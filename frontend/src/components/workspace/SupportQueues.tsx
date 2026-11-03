'use client';

import React, { useState } from 'react';
import { differenceInCalendarDays } from 'date-fns';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { Button } from '@/components/ui/Button';
import { PageHeader, Panel, QueryState, Empty, SearchField, Pagination, Status, InlineError, TextLink, DetailHeader, Field, SelectField, date, money, list, message, useWorkspaceQuery, useViewState, type PageData } from './shared';
import type { Loan } from './types';
import '@/styles/supporting-workspace.css';

export function OverdueWorkspace() {
  const role = useAuthStore(s => s.user?.role);
  const allowed = role === 'admin' || role === 'librarian';
  const view = useViewState();
  const search = view.params.get('search') || '';
  const query = useWorkspaceQuery<PageData<Loan>>('overdue-queue', '/circulation/active', { overdue: true, page: view.page, limit: 20, search: search || undefined }, allowed);
  const rows = list(query.data);
  const selected = view.params.get('loan');
  const detail = useWorkspaceQuery<Loan>('overdue-detail', `/circulation/${selected}`, { id: selected }, allowed && !!selected);
  const [pending, setPending] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState('');
  async function remind(id: string) {
    setPending(id); setError(null); setNotice('');
    try { const result = await api.post(`/circulation/${id}/remind`); setNotice(result.data.message || 'Reminder request accepted.'); }
    catch (e) { setError(message(e)); } finally { setPending(null); }
  }
  if (!allowed) return <Empty title="Staff access required">Overdue follow-up is available to librarians and administrators.</Empty>;
  return <div className="ws-stack"><PageHeader title="Overdue follow-up" description="Work from the oldest due date. Review the loan, contact the patron, then arrange its return." action={<TextLink href="/dashboard/circulation">Open circulation</TextLink>} />
    <InlineError error={error} />{notice && <p className="ws-note" role="status">{notice}</p>}
    <div className={selected ? 'ws-split' : ''}><Panel title="Follow-up queue" description="Assessed fines come from loan records; this queue does not estimate new charges.">
      <div className="ws-toolbar"><SearchField key={search} value={search} onSearch={value => view.set({ search: value, page: 1 })} placeholder="Patron, title, ISBN or barcode" /><Button variant="ghost" onClick={() => query.refetch()}>Refresh</Button></div>
      <QueryState query={query} hasData={rows.length > 0} empty={<Empty title={search ? 'No matching overdue loans' : 'No overdue loans'}>Try another search or return to circulation.</Empty>}>
        <div className="ws-table-wrap"><table className="ws-table"><thead><tr><th>Loan / patron</th><th>Due</th><th>Days late</th><th>Assessed fine</th><th>Follow-up</th></tr></thead><tbody>{rows.map(loan => <tr key={loan._id} aria-selected={selected === loan._id}><td><button className="support-record-button" onClick={() => view.set({ loan: loan._id })}>{loan.book?.title || 'Title unavailable'}</button><small className="support-subline">{loan.member?.name || 'Patron unavailable'} · {loan.member?.memberId || loan.member?.email || 'No contact recorded'}</small></td><td>{date(loan.dueDate)}</td><td><Status value="overdue" label={`${Math.max(0, differenceInCalendarDays(new Date(), new Date(loan.dueDate)))} days`} /></td><td>{money(loan.fineAmount)}</td><td><Button size="sm" variant="secondary" disabled={!!pending} onClick={() => remind(loan._id)}>{pending === loan._id ? 'Sending…' : 'Send reminder'}</Button></td></tr>)}</tbody></table></div>
      </QueryState><Pagination page={view.page} pages={query.data?.totalPages || 1} total={query.data?.totalDocs || 0} onChange={page => view.set({ page })} />
    </Panel>{selected && <aside className="ws-detail"><DetailHeader title="Loan context" onClose={() => view.set({ loan: null })} /><QueryState query={detail}>{detail.data && <div className="ws-stack"><h3>{detail.data.book?.title}</h3><dl className="support-facts"><dt>Loan ID</dt><dd className="support-mono">{detail.data._id}</dd><dt>Patron</dt><dd>{detail.data.member?.name}</dd><dt>Email</dt><dd>{detail.data.member?.email || 'Not recorded'}</dd><dt>Phone</dt><dd>{detail.data.member?.phone || 'Not recorded'}</dd><dt>Issued</dt><dd>{date(detail.data.issueDate)}</dd><dt>Due</dt><dd>{date(detail.data.dueDate)}</dd><dt>Copy</dt><dd>{detail.data.copy?.barcode || 'Not recorded'}</dd><dt>Assessed fine</dt><dd>{money(detail.data.fineAmount)}</dd></dl><TextLink href={`/dashboard/circulation?loan=${selected}`}>Manage this loan</TextLink>{detail.data.member?._id && <TextLink href={`/dashboard/fines?member=${detail.data.member._id}`}>Patron charge ledger</TextLink>}</div>}</QueryState></aside>}</div>
  </div>;
}

interface AuditEvent { _id: string; action: string; targetModel?: string; targetId?: string; performedBy?: { name?: string; email?: string; role?: string } | string; ipAddress?: string; userAgent?: string; changes?: Record<string, unknown>; createdAt?: string }
const actions = ['ISSUE_BOOK', 'RETURN_BOOK', 'RENEW_LOAN', 'MARK_LOST', 'DAMAGE_CHARGE', 'CREATE_BOOK', 'UPDATE_BOOK', 'DELETE_BOOK', 'COLLECT_FINE', 'WAIVE_FINE', 'CREATE_STAFF', 'UPDATE_STAFF_STATUS', 'RESET_STAFF_PASSWORD', 'UPDATE_PROFILE', 'CREATE_MEMBERSHIP_TYPE', 'UPDATE_MEMBERSHIP_TYPE', 'DELETE_MEMBERSHIP_TYPE'];
export function AuditWorkspace() {
  const allowed = useAuthStore(s => s.user?.role === 'admin');
  const view = useViewState();
  const search = view.params.get('search') || '';
  const action = view.params.get('action') || '';
  const query = useWorkspaceQuery<PageData<AuditEvent>>('audit-ledger', '/audit-logs', { page: view.page, limit: 20, search: search || undefined, action: action || undefined }, allowed);
  const rows = list(query.data);
  const selected = rows.find(row => row._id === view.params.get('event'));
  if (!allowed) return <Empty title="Administrator access required">Audit records are restricted to administrators.</Empty>;
  return <div className="ws-stack"><PageHeader title="Audit log" description="A chronological record of library operations and account changes." action={<Button variant="secondary" onClick={() => query.refetch()}>Refresh events</Button>} />
    <div className={selected ? 'ws-split' : ''}><Panel title="Event ledger" description="Search matches action, IP address and browser details across all records."><div className="ws-toolbar"><SearchField key={search} value={search} onSearch={value => view.set({ search: value, page: 1, event: null })} placeholder="Search event or network details" /><SelectField label="Action" value={action} onChange={e => view.set({ action: e.target.value, page: 1, event: null })} options={[{ value: '', label: 'All actions' }, ...actions.map(value => ({ value, label: value.toLowerCase().replaceAll('_', ' ') }))]} /></div>
      <QueryState query={query} hasData={rows.length > 0} empty={<Empty title="No events match these filters">Clear the search or select another action.</Empty>}><div className="ws-table-wrap"><table className="ws-table"><thead><tr><th>When</th><th>Action</th><th>Performed by</th><th>Record type</th><th>Details</th></tr></thead><tbody>{rows.map(row => <tr key={row._id} aria-selected={row._id === selected?._id}><td>{date(row.createdAt, true)}</td><td>{row.action.toLowerCase().replaceAll('_', ' ')}</td><td>{typeof row.performedBy === 'object' ? row.performedBy?.name || row.performedBy?.email : row.performedBy || 'System / not recorded'}</td><td>{row.targetModel || '—'}</td><td><Button variant="ghost" size="sm" onClick={() => view.set({ event: row._id })}>Inspect event</Button></td></tr>)}</tbody></table></div></QueryState>
      <Pagination page={view.page} pages={query.data?.totalPages || 1} total={query.data?.totalDocs || 0} onChange={page => view.set({ page, event: null })} />
    </Panel>{selected && <aside className="ws-detail"><DetailHeader title="Event detail" subtitle={date(selected.createdAt, true)} onClose={() => view.set({ event: null })} /><dl className="support-facts"><dt>Event</dt><dd className="support-mono">{selected._id}</dd><dt>Action</dt><dd>{selected.action}</dd><dt>Target</dt><dd className="support-mono">{selected.targetModel || '—'} {selected.targetId || ''}</dd><dt>Actor email</dt><dd>{typeof selected.performedBy === 'object' ? selected.performedBy.email || 'Not recorded' : 'Not recorded'}</dd><dt>IP address</dt><dd>{selected.ipAddress || 'Not recorded'}</dd><dt>Browser</dt><dd>{selected.userAgent || 'Not recorded'}</dd></dl><h3>Recorded changes</h3>{selected.changes && Object.keys(selected.changes).length ? <pre className="support-json">{JSON.stringify(selected.changes, null, 2)}</pre> : <p className="ws-note">No change payload was recorded for this event.</p>}</aside>}</div>
  </div>;
}
