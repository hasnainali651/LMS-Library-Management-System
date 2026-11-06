'use client';

import React, { useMemo, useState } from 'react';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Icon } from '@/components/ui/Icon';
import {
  Empty,
  Field,
  InlineError,
  PageHeader,
  Panel,
  QueryState,
  RecordIdentity,
  SelectField,
  date,
  downloadCSV,
  message,
  money,
  number,
  useViewState,
  useWorkspaceQuery,
  useWorkspaceRefresh,
} from './shared';

type Metric = 'loans' | 'returns' | 'overdue' | 'fines';
type GroupBy = 'day' | 'month' | 'category';
interface ReportData {
  metric: Metric; groupBy: GroupBy; from: string; to: string; timezone: string; asOf: string;
  total: number; previousTotal?: number | null; change?: number | null; unit: 'count' | 'PKR';
  series: { label: string; value: number }[];
  records: { id: string; label: string; detail?: string; date?: string; value: number }[];
  totalRecords: number; page: number; totalPages: number; definition: string;
}
interface SavedView { _id: string; name: string; metric: Metric; groupBy: GroupBy; from: string; to: string; compare: boolean; visibility: string; }

const metricLabels: Record<Metric, string> = { loans: 'Loans issued', returns: 'Returns processed', overdue: 'Overdue loans', fines: 'Fines collected' };
const isoDaysAgo = (days: number) => { const value = new Date(); value.setDate(value.getDate() - days); return value.toISOString().slice(0, 10); };

export function ReportsWorkspace() {
  const { params, set, page } = useViewState();
  const metric = (params.get('metric') as Metric) || 'loans';
  const groupBy = (params.get('groupBy') as GroupBy) || 'day';
  const from = params.get('from') || isoDaysAgo(29);
  const to = params.get('to') || new Date().toISOString().slice(0, 10);
  const compare = params.get('compare') !== 'false';
  const query = useWorkspaceQuery<ReportData>('report', '/workspace/reports/run', { metric, groupBy, from, to, compare, page, limit: 10 });
  const views = useWorkspaceQuery<SavedView[]>('report-views', '/workspace/reports/views');
  const refresh = useWorkspaceRefresh();
  const data = query.data;
  const [saveOpen, setSaveOpen] = useState(false);
  const [viewName, setViewName] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [linkCopied, setLinkCopied] = useState(false);
  const reportLink = () => `${window.location.origin}/dashboard/analytics?metric=${metric}&groupBy=${groupBy}&from=${from}&to=${to}`;
  const copyLink = async () => {
    try { await navigator.clipboard.writeText(reportLink()); setLinkCopied(true); setTimeout(() => setLinkCopied(false), 2000); }
    catch { /* clipboard unavailable; link remains shareable by hand */ }
  };
  const exportView = () => {
    if (!data) return;
    downloadCSV(`${data.metric}-${data.groupBy}-${from}-to-${to}.csv`, ['Record', 'Detail', 'Date', 'Value'], data.records.map(record => [record.label, record.detail, record.date, record.value]));
  };
  const maxSeries = useMemo(() => Math.max(...(data?.series || []).map(item => item.value), 1), [data?.series]);
  const update = (values: Record<string, string | number | null>) => set({ ...values, page: values.page ?? 1 });
  const formatValue = (value: number) => data?.unit === 'PKR' ? money(value) : number(value);
  const save = async (event: React.FormEvent) => {
    event.preventDefault(); setSaving(true); setError(null);
    try { await api.post('/workspace/reports/views', { name: viewName, metric, groupBy, from, to, compare, visibility: 'private' }); setSaveOpen(false); setViewName(''); refresh(); }
    catch (err) { setError(message(err)); } finally { setSaving(false); }
  };

  return <>
    <PageHeader title="Reports" description={data ? `${data.definition} · Updated ${date(data.asOf, true)}` : 'Configure a library question, examine the result, and open its evidence.'} action={<Button variant="primary" onClick={() => setSaveOpen(true)} leftIcon={<Icon name="save" />}>Save view</Button>} />
    <Panel>
      <div className="ws-form-grid">
        <SelectField label="Question" value={metric} onChange={event => update({ metric: event.target.value })} options={Object.entries(metricLabels).map(([value, label]) => ({ value, label }))} />
        <SelectField label="Group by" value={groupBy} onChange={event => update({ groupBy: event.target.value })} options={[{ value: 'day', label: 'Day' }, { value: 'month', label: 'Month' }, { value: 'category', label: 'Category' }]} />
        <Field label="From" type="date" value={from} onChange={event => update({ from: event.target.value })} />
        <Field label="To" type="date" value={to} onChange={event => update({ to: event.target.value })} />
      </div>
      <div className="ws-actions" style={{ marginTop: 20 }}>
        <button type="button" className="ws-action" aria-pressed={compare} onClick={() => update({ compare: compare ? 'false' : 'true' })}>{compare ? 'Comparing with the previous period' : 'Compare with previous period'}</button>
        {views.data?.length ? <SelectField label="Saved views" value="" onChange={event => { const view = views.data?.find(item => item._id === event.target.value); if (view) update({ metric: view.metric, groupBy: view.groupBy, from: view.from, to: view.to, compare: view.compare ? 'true' : 'false' }); }} options={[{ value: '', label: 'Open a saved view…' }, ...views.data.map(view => ({ value: view._id, label: view.name }))]} /> : null}
      </div>
    </Panel>
    <QueryState query={query} hasData={!!data} empty={<Empty title="No report data for this range">Try a wider date range or choose another question.</Empty>}>
      {data && <div className="ws-stack" style={{ marginTop: 24 }}>
        <div className="ws-metric-strip">
          <div className="ws-metric"><span className="ws-metric-label">{metricLabels[data.metric]}</span><strong>{formatValue(data.total)}</strong><small>{compare && data.previousTotal != null ? `${data.change && data.change > 0 ? '+' : ''}${data.change ?? 0}% vs previous period` : 'Selected period'}</small></div>
          <div className="ws-metric"><span className="ws-metric-label">Evidence records</span><strong>{number(data.totalRecords)}</strong><small>{date(data.from)} – {date(data.to)}</small></div>
        </div>
        <div className="ws-overview-grid">
          <Panel title="Trend and distribution" description={`${data.groupBy} · ${data.unit === 'PKR' ? 'PKR' : 'records'}`}>
            <div className="ws-report-chart" role="img" aria-label={`${metricLabels[data.metric]} by ${data.groupBy}`}>
              {data.series.length ? data.series.map(item => <div className="ws-report-bar-row" key={item.label}><span>{item.label}</span><div><i style={{ width: `${Math.max(2, item.value / maxSeries * 100)}%` }} /></div><strong>{formatValue(item.value)}</strong></div>) : <p className="ws-note">No matching periods in this range.</p>}
            </div>
          </Panel>
          <Panel title="Interpretation" description="The definition used for this result.">
            <p className="ws-note">{data.definition}</p>
            {compare && data.previousTotal != null && <dl className="ws-facts"><div><dt>Selected period</dt><dd>{formatValue(data.total)}</dd></div><div><dt>Previous period</dt><dd>{formatValue(data.previousTotal)}</dd></div><div><dt>Change</dt><dd>{data.change && data.change > 0 ? '+' : ''}{data.change ?? 0}%</dd></div></dl>}
            <button type="button" className="ws-text-link" onClick={copyLink}>{linkCopied ? 'Link copied' : 'Copy report link'}<Icon name={linkCopied ? 'check-circle' : 'arrow-right'} /></button>
          </Panel>
          <Panel className="ws-wide" title="Evidence records" description="Open the records behind the selected result." action={<Button variant="secondary" size="sm" disabled={!data.records.length} onClick={exportView} leftIcon={<Icon name="download" />}>Export this view</Button>}>
            {data.records.length ? <div className="ws-table-wrap"><table className="ws-table"><thead><tr><th>Record</th><th>Detail</th><th>Date</th><th className="ws-num">Value</th></tr></thead><tbody>{data.records.map(record => <tr key={record.id}><td><RecordIdentity title={record.label} subtitle={record.id} /></td><td>{record.detail || '—'}</td><td>{date(record.date)}</td><td className="ws-num">{formatValue(record.value)}</td></tr>)}</tbody></table></div> : <Empty title="No evidence records">The aggregate is zero for this period.</Empty>}
            {data.totalPages > 1 && <div className="ws-pagination"><span>Page {data.page} of {data.totalPages}</span><div><button aria-label="Previous page" disabled={data.page <= 1} onClick={() => update({ page: data.page - 1 })}><Icon name="chevron-left" /></button><button aria-label="Next page" disabled={data.page >= data.totalPages} onClick={() => update({ page: data.page + 1 })}><Icon name="chevron-right" /></button></div></div>}
          </Panel>
        </div>
      </div>}
    </QueryState>
    <Modal open={saveOpen} onOpenChange={setSaveOpen} title="Save report view" description="Save the current question and date range for later reuse."><form onSubmit={save}><Field label="View name" required value={viewName} onChange={event => setViewName(event.target.value)} placeholder="Monthly circulation…" /><InlineError error={error} /><div className="ws-form-footer"><Button variant="primary" isLoading={saving}>Save view</Button></div></form></Modal>
  </>;
}
