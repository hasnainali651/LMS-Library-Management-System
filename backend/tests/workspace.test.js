const { parseParameters, run } = require('../src/services/workspaceReportService');
const { transition, transitionAllowed, assertReceiptAllowed, receiptFingerprint } = require('../src/services/workspaceAcquisitionService');
const Transaction = require('../src/models/Transaction');

describe('Workspace acquisition and report workflow rules', () => {
  afterEach(() => jest.restoreAllMocks());

  test('transition rules require request -> approval -> order and make cancellation terminal', () => {
    expect(transitionAllowed('approve', 'requested')).toBe(true);
    expect(transitionAllowed('approve', 'approved')).toBe(false);
    expect(transitionAllowed('order', 'requested')).toBe(false);
    expect(transitionAllowed('order', 'approved')).toBe(true);
    expect(transitionAllowed('cancel', 'ordered')).toBe(true);
    expect(transitionAllowed('cancel', 'completed')).toBe(false);
    expect(transitionAllowed('cancel', 'cancelled')).toBe(false);
  });

  test('receipt validation rejects unapproved/complete acquisitions and over-receipts', () => {
    expect(() => assertReceiptAllowed('requested', 0, 1, 2)).toThrow(/ordered or partially/);
    expect(() => assertReceiptAllowed('ordered', 2, 1, 2)).toThrow(/exceeds/);
    expect(() => assertReceiptAllowed('partially_received', 1, 1, 2)).not.toThrow();
  });

  test('librarians cannot approve and receipt request retries are idempotency-key stable', async () => {
    await expect(transition('507f1f77bcf86cd799439011', { action: 'approve' }, { _id: '507f1f77bcf86cd799439012', role: 'librarian' }))
      .rejects.toMatchObject({ statusCode: 403 });
    const values = { requestId: 'receipt-1', quantity: 2, unitCost: 10, shelfLocation: 'A-1', condition: 'new', notes: '' };
    expect(receiptFingerprint(values, '507f1f77bcf86cd799439013')).toBe(receiptFingerprint(values, '507f1f77bcf86cd799439013'));
    expect(receiptFingerprint({ ...values, bookId: '507f1f77bcf86cd799439013' }, '507f1f77bcf86cd799439013')).toBe(receiptFingerprint(values, '507f1f77bcf86cd799439013'));
    expect(receiptFingerprint(values, '507f1f77bcf86cd799439013')).not.toBe(receiptFingerprint({ ...values, quantity: 1 }, '507f1f77bcf86cd799439013'));
  });

  test('report date parsing uses exact local dates, bounded ranges, and strict pagination', () => {
    const params = parseParameters({ metric: 'loans', groupBy: 'day', from: '2026-01-01', to: '2026-01-02', compare: 'true', page: '2', limit: '10' });
    expect(params.timezone).toBe(process.env.LIBRARY_TIMEZONE || 'Asia/Karachi');
    expect(params.compare).toBe(true);
    expect(params.page).toBe(2);
    expect(() => parseParameters({ metric: 'loans', groupBy: 'day', from: '2026-01-03', to: '2026-01-02' })).toThrow(/ordered/);
    expect(() => parseParameters({ metric: 'loans', groupBy: 'day', from: '2024-01-01', to: '2026-01-02' })).toThrow(/two years/);
    expect(() => parseParameters({ metric: 'fines', groupBy: 'day', from: '2026-02-30', to: '2026-03-01' })).toThrow(/Invalid from/);
  });

  test('report aggregation reconciles grouped series to total and compares equal preceding range', async () => {
    const current = { series: [{ label: '2026-01-02', value: 2 }, { label: '2026-01-03', value: 1 }], count: [{ total: 3 }], records: [] };
    jest.spyOn(Transaction, 'aggregate').mockResolvedValueOnce([current]).mockResolvedValueOnce([{ _id: null, total: 2 }]);
    const result = await run({ metric: 'loans', groupBy: 'day', from: '2026-01-02', to: '2026-01-03', compare: 'true', limit: '25' }, new Date('2026-01-04T12:00:00Z'));
    expect(result.total).toBe(3);
    expect(result.previousTotal).toBe(2);
    expect(result.change).toBe(50);
    expect(result.series).toEqual([{ label: '2026-01-02', value: 2 }, { label: '2026-01-03', value: 1 }]);
    const currentMatch = Transaction.aggregate.mock.calls[0][0][0].$match;
    const previousMatch = Transaction.aggregate.mock.calls[1][0][0].$match;
    expect(currentMatch.issueDate.$gte).toEqual(expect.any(Date));
    expect(currentMatch.issueDate.$lt).toEqual(expect.any(Date));
    expect(previousMatch.issueDate.$lt).toEqual(currentMatch.issueDate.$gte);
  });

  test('report aggregation uses actual payment events for fine evidence', async () => {
    const Fine = require('../src/models/Fine');
    jest.spyOn(Fine, 'aggregate').mockResolvedValueOnce([{ series: [{ label: '2026-01-02', value: 12.5 }], count: [{ total: 1 }], records: [] }]);
    const result = await run({ metric: 'fines', groupBy: 'day', from: '2026-01-02', to: '2026-01-02', limit: '25' });
    expect(result.unit).toBe('PKR');
    expect(result.total).toBe(12.5);
    const pipeline = Fine.aggregate.mock.calls[0][0];
    expect(pipeline[0].$match['payments.paidAt']).toEqual(expect.objectContaining({ $gte: expect.any(Date), $lt: expect.any(Date) }));
    expect(pipeline[1]).toEqual({ $unwind: '$payments' });
  });
});
