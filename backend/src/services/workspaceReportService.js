const { DateTime, IANAZone } = require('luxon');
const Transaction = require('../models/Transaction');
const Fine = require('../models/Fine');
const ReportView = require('../models/ReportView');
const ApiError = require('../utils/ApiError');
const validate = require('../utils/workspaceValidation');

const timezone = () => {
  const zone = process.env.LIBRARY_TIMEZONE || 'Asia/Karachi';
  if (!IANAZone.isValidZone(zone)) throw new ApiError(500, 'Library timezone is not configured correctly.');
  return zone;
};

const parseParameters = (input) => {
  const zone = timezone();
  if (!['loans', 'returns', 'overdue', 'fines'].includes(input.metric)) throw new ApiError(400, 'metric must be loans, returns, overdue, or fines.');
  if (!['day', 'month', 'category'].includes(input.groupBy)) throw new ApiError(400, 'groupBy must be day, month, or category.');
  const date = (value, name) => {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new ApiError(400, `${name} must be YYYY-MM-DD.`);
    const parsed = DateTime.fromISO(value, { zone }).startOf('day');
    if (!parsed.isValid || parsed.toISODate() !== value) throw new ApiError(400, `Invalid ${name} date.`);
    return parsed;
  };
  const start = date(input.from, 'from');
  const last = date(input.to, 'to');
  const end = last.plus({ days: 1 });
  if (last < start || end > start.plus({ years: 2 })) throw new ApiError(400, 'Report range must be ordered and at most two years, including both dates.');
  if (input.compare !== undefined && ![true, false, 'true', 'false'].includes(input.compare)) throw new ApiError(400, 'compare must be true or false.');
  const days = Math.round(end.diff(start, 'days').days);
  return {
    metric: input.metric, groupBy: input.groupBy, from: input.from, to: input.to,
    compare: input.compare === true || input.compare === 'true', timezone: zone,
    start: start.toJSDate(), end: end.toJSDate(), previousStart: start.minus({ days }).toJSDate(),
    ...validate.pagination(input),
  };
};

const definitions = {
  loans: 'Loans issued within the selected library-local dates, counted by issueDate, including loans since returned or lost.',
  returns: 'Returned loans within the selected library-local dates, counted by returnDate; lost closures are excluded.',
  overdue: 'Currently outstanding loans (active or overdue) with dueDate before asOf and within the selected dates. This is not a historical overdue snapshot; comparison counts currently outstanding loans due in the preceding range.',
  fines: 'PKR actually collected from individual fine payment ledger entries by paidAt within the selected dates. Assessments, outstanding balances, and waivers are excluded.',
};

const source = (metric, start, end, asOf) => {
  if (metric === 'fines') {
    const range = { $gte: start, $lt: end };
    return {
      Model: Fine, date: '$payments.paidAt', value: '$payments.amount',
      stages: [{ $match: { 'payments.paidAt': range } }, { $unwind: '$payments' }, { $match: { 'payments.paidAt': range } }],
    };
  }
  const field = { loans: 'issueDate', returns: 'returnDate', overdue: 'dueDate' }[metric];
  const match = { [field]: { $gte: start, $lt: metric === 'overdue' && asOf < end ? asOf : end } };
  if (metric === 'returns') match.status = 'returned';
  if (metric === 'overdue') match.status = { $in: ['active', 'overdue'] };
  return { Model: Transaction, date: `$${field}`, value: 1, stages: [{ $match: match }] };
};

const bookLookup = (metric) => [
  ...(metric === 'fines' ? [{ $lookup: { from: Transaction.collection.name, localField: 'transaction', foreignField: '_id', as: 'reportLoan' } }] : []),
  { $lookup: { from: 'books', localField: metric === 'fines' ? 'reportLoan.book' : 'book', foreignField: '_id', as: 'reportBook' } },
];

const seriesStages = (params, dataSource) => {
  const category = params.groupBy === 'category';
  return [
    ...(category ? bookLookup(params.metric) : []),
    ...(category ? [{ $set: { reportCategories: { $ifNull: [{ $arrayElemAt: ['$reportBook.categories', 0] }, []] } } }] : []),
    { $group: {
      _id: category ? { $ifNull: [{ $arrayElemAt: ['$reportCategories', 0] }, 'Uncategorised'] }
        : { $dateToString: { date: dataSource.date, format: params.groupBy === 'day' ? '%Y-%m-%d' : '%Y-%m', timezone: params.timezone } },
      value: { $sum: dataSource.value },
    } },
    { $sort: { _id: 1 } },
    { $project: { _id: 0, label: '$_id', value: { $round: ['$value', 2] } } },
  ];
};

const recordStages = (params, dataSource) => {
  const fines = params.metric === 'fines';
  const sort = { [dataSource.date.slice(1)]: -1, _id: -1, ...(fines ? { 'payments._id': -1 } : {}) };
  return [
    { $sort: sort }, { $skip: params.skip }, { $limit: params.limit },
    ...bookLookup(params.metric),
    { $lookup: { from: 'users', localField: 'member', foreignField: '_id', as: 'reportMember' } },
    { $project: {
      _id: 0,
      id: fines ? { $concat: [{ $toString: '$_id' }, ':', '$payments.receiptNumber'] } : { $toString: '$_id' },
      label: fines ? '$payments.receiptNumber' : { $ifNull: [{ $arrayElemAt: ['$reportBook.title', 0] }, 'Catalog title unavailable'] },
      detail: { $concat: [
        { $ifNull: [{ $arrayElemAt: ['$reportMember.name', 0] }, 'Member unavailable'] }, ' · ',
        fines ? '$type' : '$status',
      ] },
      date: dataSource.date, value: fines ? { $round: [dataSource.value, 2] } : { $literal: 1 },
    } },
  ];
};

const fillSeries = (rows, params) => {
  if (params.groupBy === 'category') return rows;
  const values = new Map(rows.map((row) => [row.label, row.value]));
  let cursor = DateTime.fromJSDate(params.start, { zone: params.timezone }).startOf(params.groupBy);
  const end = DateTime.fromJSDate(params.end, { zone: params.timezone });
  const result = [];
  while (cursor < end) {
    const label = cursor.toFormat(params.groupBy === 'day' ? 'yyyy-MM-dd' : 'yyyy-MM');
    result.push({ label, value: values.get(label) || 0 });
    cursor = cursor.plus(params.groupBy === 'day' ? { days: 1 } : { months: 1 });
  }
  return result;
};

const round = (value) => Math.round((value + Number.EPSILON) * 100) / 100;

const run = async (input, asOf = new Date()) => {
  const params = parseParameters(input);
  const current = source(params.metric, params.start, params.end, asOf);
  const previous = source(params.metric, params.previousStart, params.start, asOf);
  const [results, prior] = await Promise.all([
    current.Model.aggregate([...current.stages, { $facet: {
      series: seriesStages(params, current),
      count: [{ $count: 'total' }],
      records: recordStages(params, current),
    } }]),
    params.compare ? previous.Model.aggregate([...previous.stages, { $group: { _id: null, total: { $sum: previous.value } } }]) : Promise.resolve([]),
  ]);
  const result = results[0] || { series: [], count: [], records: [] };
  const series = fillSeries(result.series, params);
  const total = round(series.reduce((sum, item) => sum + item.value, 0));
  const previousTotal = params.compare ? round(prior[0]?.total || 0) : null;
  const change = params.compare ? (previousTotal ? round((total - previousTotal) / previousTotal * 100) : total ? null : 0) : null;
  const totalRecords = result.count[0]?.total || 0;
  return {
    metric: params.metric, groupBy: params.groupBy, from: params.from, to: params.to,
    timezone: params.timezone, asOf, total, previousTotal, change,
    unit: params.metric === 'fines' ? 'PKR' : 'count', series, records: result.records,
    totalRecords, page: params.page, totalPages: Math.ceil(totalRecords / params.limit),
    definition: `${definitions[params.metric]}${params.groupBy === 'category' ? ' Each event is counted once under the book’s first current catalog category, or Uncategorised.' : ''} Change is a percentage versus the same number of preceding local calendar days; null when comparison is off or a nonzero total has a zero baseline.`,
  };
};

const listViews = (actor) => ReportView.find({ $or: [{ owner: actor._id }, { visibility: 'staff' }] }).sort({ createdAt: -1, _id: -1 }).lean();

const saveView = async (input, actor) => {
  const params = parseParameters(input);
  const name = validate.text(input.name, 'name', { required: true, max: 120 });
  const visibility = input.visibility === undefined ? 'private' : input.visibility;
  if (!['private', 'staff'].includes(visibility)) throw new ApiError(400, 'visibility must be private or staff.');
  return ReportView.create({ name, metric: params.metric, groupBy: params.groupBy, from: params.from, to: params.to, compare: params.compare, owner: actor._id, visibility });
};

const deleteView = async (id, actor) => {
  validate.objectId(id);
  const result = await ReportView.deleteOne({ _id: id, owner: actor._id });
  if (!result.deletedCount) throw new ApiError(404, 'Owned report view not found.');
  return { deleted: true, id };
};

module.exports = { timezone, parseParameters, run, listViews, saveView, deleteView };
