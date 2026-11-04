'use client';

import React, { useState } from 'react';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { useStateDraft } from '@/hooks/useFormDraft';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { PageHeader, Panel, QueryState, Empty, SearchField, ViewTabs, Pagination, Status, InlineError, Field, SelectField, DetailHeader, date, money, list, message, downloadCSV, useWorkspaceQuery, useWorkspaceRefresh, useViewState, type PageData } from './shared';
import type { Patron } from './types';
import '@/styles/supporting-workspace.css';

interface Fine {
  _id: string; member?: Patron | string; transaction?: { _id: string; book?: { _id: string; title: string }; dueDate?: string; returnDate?: string };
  type: string; amount: number; paidAmount: number; waivedAmount?: number; status: string; createdAt: string;
  assessments?: { amount: number; assessedAt: string; overdueDays?: number }[];
  payments?: { amount: number; paidAt: string; receiptNumber: string; paymentMethod: string; collectedBy?: { name: string } }[];
  waivers?: { amount: number; waivedAt: string; reason: string; waivedBy?: { name: string } }[];
}
interface Receipt { receiptNumber: string; amountCollected: number; paymentMethod: string; paidAt: string; remainingMemberBalance: number }
const balance = (fine: Fine) => Math.max(0, Math.round((fine.amount - (fine.paidAmount || 0) - (fine.waivedAmount || 0)) * 100) / 100);
const memberId = (fine: Fine) => typeof fine.member === 'string' ? fine.member : fine.member?._id;
export default function FinesWorkspace() {
  const user = useAuthStore(s => s.user);
  return <FinesContent key={user?._id} staff={user?.role === 'admin' || user?.role === 'librarian'} admin={user?.role === 'admin'} memberId={user?._id || ''} />;
}
function FinesContent({ staff, admin, memberId: personalMemberId }: { staff: boolean; admin: boolean; memberId: string }) {
  const view = useViewState(); const refresh = useWorkspaceRefresh();
  const member = staff ? view.params.get('member') || '' : '';
  const status = view.params.get('status') || '';
  const [patronSearch, setPatronSearch] = useState('');
  const patrons = useWorkspaceQuery<PageData<Patron>>('fine-patron-search', '/members', { search: patronSearch, limit: 10 }, staff && !!patronSearch);
  const query = useWorkspaceQuery<PageData<Fine> | Fine[]>('charge-ledger', staff ? '/fines' : `/fines/member/${personalMemberId}`, staff ? { page: view.page, limit: 20, member: member || undefined, status: status || undefined } : {}, !!personalMemberId);
  const allRows = list(query.data);
  const filtered = staff ? allRows : allRows.filter(f => !status || f.status === status);
  const rows = staff || !Array.isArray(query.data) ? filtered : filtered.slice((view.page - 1) * 20, view.page * 20);
  const pageData = !Array.isArray(query.data) ? query.data : undefined;
  const [selected, setSelected] = useState<Fine[]>([]);
  const [detail, setDetail] = useState<Fine | null>(null);
  const [waiver, setWaiver] = useState<Fine | null>(null);
  const [reason, setReason] = useState(''); const [amount, setAmount] = useState(''); const [method, setMethod] = useState('cash');
  const [busy, setBusy] = useState(false); const [error, setError] = useState<string | null>(null); const [receipt, setReceipt] = useState<Receipt | null>(null);
  const total = Math.round(selected.reduce((sum, f) => sum + balance(f), 0) * 100) / 100;
  const collectionDraft = useStateDraft({ formId: 'fine-collection', entityId: JSON.stringify(selected.map(f => f._id).sort()), enabled: staff && selected.length > 0, label: 'Fine collection', fields: ['paymentAmount', 'paymentMethod'], values: { paymentAmount: amount, paymentMethod: method }, onRestore: d => { if (d.paymentAmount !== undefined) setAmount(d.paymentAmount); if (d.paymentMethod !== undefined) setMethod(d.paymentMethod); } });
  const waiverDraft = useStateDraft({ formId: 'fine-waiver', entityId: waiver?._id, enabled: !!waiver, label: 'Fine waiver justification', fields: ['waiveReason'], values: { waiveReason: reason }, onRestore: d => { if (d.waiveReason !== undefined) setReason(d.waiveReason); } });
  function select(fine: Fine) {
    setError(null); setReceipt(null);
    if (selected.length && memberId(selected[0]) !== memberId(fine)) { setError('Payments belong to one patron. Clear the selection before choosing another patron.'); return; }
    setSelected(current => current.some(f => f._id === fine._id) ? current.filter(f => f._id !== fine._id) : [...current, fine]); setAmount('');
  }
  async function collect(e: React.FormEvent) {
    e.preventDefault(); setError(null);
    if (!selected.length || Number(amount) <= 0 || Number(amount) > total) { setError('Enter an amount greater than zero and no more than the selected collectible balance.'); return; }
    setBusy(true);
    try { const response = await api.post('/fines/collect', { fineIds: selected.map(f => f._id), amount: Number(amount), paymentMethod: method }); setReceipt(response.data.data); collectionDraft.clearDraft(); setSelected([]); setAmount(''); setDetail(null); await refresh(); }
    catch (e) { setError(message(e)); } finally { setBusy(false); }
  }
  async function waive(e: React.FormEvent) {
    e.preventDefault(); if (!waiver || reason.trim().length < 20) return; setBusy(true); setError(null);
    try { await api.post('/fines/waive', { fineId: waiver._id, reason: reason.trim() }); waiverDraft.clearDraft(); setWaiver(null); setSelected([]); setDetail(null); await refresh(); }
    catch (e) { setError(message(e)); } finally { setBusy(false); }
  }
  const exportRows = () => downloadCSV('fine-ledger-page.csv', ['Fine ID', 'Patron', 'Title', 'Type', 'Assessed', 'Paid', 'Waived', 'Collectible', 'Status', 'Created'], rows.map(f => [f._id, typeof f.member === 'object' ? f.member.name : f.member, f.transaction?.book?.title, f.type, f.amount, f.paidAmount, f.waivedAmount || 0, balance(f), f.status, f.createdAt]));
  return <div className="ws-stack"><PageHeader title={staff ? 'Charges & payments' : 'My fines'} description={staff ? 'Review assessed charges, collect a patron’s payment and retain the receipt.' : 'Your assessed charges, payments and waivers. Contact the library desk to settle a balance.'} action={<Button variant="secondary" disabled={!rows.length} onClick={exportRows}>Export current page</Button>} />
    {staff && <Panel title="Find a patron" description="Choose a patron to focus their ledger, or review all charges."><div className="ws-toolbar"><SearchField value={patronSearch} onSearch={setPatronSearch} placeholder="Patron name, email or member ID" />{member && <Button variant="ghost" onClick={() => { view.set({ member: null, page: 1 }); setSelected([]); }}>Show all patrons</Button>}</div>{patronSearch && <QueryState query={patrons} hasData={list(patrons.data).length > 0} empty={<Empty title="No matching patrons" />}><div className="support-patron-results">{list(patrons.data).map(p => <Button key={p._id} variant="ghost" onClick={() => { view.set({ member: p._id, page: 1 }); setPatronSearch(''); setSelected([]); }}>{p.name} · {p.memberId || p.email}</Button>)}</div></QueryState>}</Panel>}
    <InlineError error={waiver ? null : error} />
    {receipt && <Panel title="Payment receipt"><div className="support-receipt"><strong className="support-mono">{receipt.receiptNumber}</strong><dl className="support-facts"><dt>Collected</dt><dd>{money(receipt.amountCollected)}</dd><dt>Method / date</dt><dd>{receipt.paymentMethod} · {date(receipt.paidAt, true)}</dd><dt>Patron balance</dt><dd>{money(receipt.remainingMemberBalance)}</dd></dl><Button variant="secondary" onClick={() => downloadCSV(`${receipt.receiptNumber}.csv`, ['Receipt', 'Amount', 'Method', 'Paid at', 'Remaining balance'], [[receipt.receiptNumber, receipt.amountCollected, receipt.paymentMethod, receipt.paidAt, receipt.remainingMemberBalance]])}>Download receipt</Button></div></Panel>}
    {staff && selected.length > 0 && <Panel title={`Collect payment · ${typeof selected[0].member === 'object' ? selected[0].member.name : 'Selected patron'}`} description={`${selected.length} charges selected · ${money(total)} collectible`}><form className="support-form" onSubmit={collect}><div className="ws-form-grid"><Field label="Payment amount (PKR)" type="number" min="0.01" max={total} step="0.01" required value={amount} onChange={e => setAmount(e.target.value)} /><SelectField label="Payment method" value={method} onChange={e => setMethod(e.target.value)} options={[{ value: 'cash', label: 'Cash' }, { value: 'online', label: 'Online' }]} /></div><div className="ws-actions"><Button type="submit" disabled={busy}>Record payment</Button><Button type="button" variant="secondary" onClick={() => setAmount(total.toFixed(2))}>Use full balance</Button><Button type="button" variant="ghost" disabled={busy} onClick={() => setSelected([])}>Clear selection</Button></div></form></Panel>}
    <div className={detail ? 'ws-split' : ''}><Panel title={member ? 'Patron ledger' : 'Charge ledger'} description="Collectible = assessed − paid − waived. Totals shown in rows are authoritative ledger amounts."><div className="ws-toolbar"><ViewTabs value={status} onChange={value => view.set({ status: value, page: 1 })} items={[{ value: '', label: 'All charges' }, ...['pending', 'partial', 'paid', 'waived'].map(value => ({ value, label: value }))]} /><Button variant="ghost" onClick={() => { setSelected([]); query.refetch(); }}>Refresh</Button></div>
      <QueryState query={query} hasData={rows.length > 0} empty={<Empty title="No charges in this view">Your selected filters have no charge records.</Empty>}><div className="ws-table-wrap"><table className="ws-table"><thead><tr>{staff && <th>Select</th>}<th>Charge / patron</th><th>Assessed</th><th>Paid / waived</th><th>Collectible</th><th>Status</th><th>Ledger</th></tr></thead><tbody>{rows.map(f => <tr key={f._id}>{staff && <td><input type="checkbox" aria-label={`Select charge ${f._id}`} disabled={balance(f) <= 0 || busy} checked={selected.some(s => s._id === f._id)} onChange={() => select(f)} /></td>}<td><strong>{f.transaction?.book?.title || `${f.type} charge`}</strong><small className="support-subline">{typeof f.member === 'object' ? `${f.member.name} · ` : ''}{f.type} · {date(f.createdAt)}</small></td><td>{money(f.amount)}</td><td>{money(f.paidAmount)}<small className="support-subline">{money(f.waivedAmount || 0)} waived</small></td><td>{money(balance(f))}</td><td><Status value={f.status} /></td><td><Button size="sm" variant="ghost" onClick={() => setDetail(f)}>Details</Button>{admin && balance(f) > 0 && <Button size="sm" variant="ghost" disabled={busy} onClick={() => { setWaiver(f); setReason(''); setError(null); }}>Waive</Button>}</td></tr>)}</tbody></table></div></QueryState>
      <Pagination page={view.page} pages={pageData?.totalPages || Math.max(1, Math.ceil(filtered.length / 20))} total={pageData?.totalDocs ?? filtered.length} onChange={page => view.set({ page })} />
    </Panel>{detail && <aside className="ws-detail"><DetailHeader title="Charge history" subtitle={detail.transaction?.book?.title} onClose={() => setDetail(null)} /><p className="support-mono">{detail._id}</p><dl className="support-facts"><dt>Due date</dt><dd>{date(detail.transaction?.dueDate)}</dd><dt>Returned</dt><dd>{date(detail.transaction?.returnDate)}</dd><dt>Collectible</dt><dd>{money(balance(detail))}</dd></dl><h3>Assessments</h3>{detail.assessments?.map((entry, i) => <p className="ws-note" key={i}>{date(entry.assessedAt)} · {money(entry.amount)}{entry.overdueDays != null && ` · ${entry.overdueDays} days overdue`}</p>)}<h3>Payments</h3>{detail.payments?.length ? detail.payments.map((entry, i) => <div className="ws-note" key={i}><strong>{money(entry.amount)} · {entry.paymentMethod}</strong><p>{date(entry.paidAt, true)}</p><p className="support-mono">{entry.receiptNumber}</p>{entry.collectedBy?.name && <p>Collected by {entry.collectedBy.name}</p>}<Button size="sm" variant="ghost" onClick={() => downloadCSV(`${entry.receiptNumber}.csv`, ['Receipt', 'Fine', 'Amount allocated', 'Method', 'Date'], [[entry.receiptNumber, detail._id, entry.amount, entry.paymentMethod, entry.paidAt]])}>Download allocation receipt</Button></div>) : <p className="ws-note">No payments recorded.</p>}<h3>Waivers</h3>{detail.waivers?.length ? detail.waivers.map((entry, i) => <p className="ws-note" key={i}>{money(entry.amount)} · {date(entry.waivedAt)}<br />{entry.reason}{entry.waivedBy?.name && ` — ${entry.waivedBy.name}`}</p>) : <p className="ws-note">No waivers recorded.</p>}</aside>}</div>
    <Modal open={!!waiver} onOpenChange={open => { if (!open && !busy) setWaiver(null); }} title="Waive remaining charge" description={`Waive ${waiver ? money(balance(waiver)) : ''}. A justification is recorded in the audit log.`}><form className="support-form" onSubmit={waive}><label htmlFor="waiver-reason">Justification (at least 20 characters)</label><textarea id="waiver-reason" className="support-textarea" minLength={20} required value={reason} onChange={e => setReason(e.target.value)} /><InlineError error={error} /><Button type="submit" disabled={busy || reason.trim().length < 20}>Confirm waiver</Button></form></Modal>
  </div>;
}
