'use client';

import React, { useState } from 'react';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { useAuthStore } from '@/store/authStore';
import { ActionLink, Empty, InlineError, PageHeader, Panel, Pagination, QueryState, RecordIdentity, SearchField, Status, date, list, message, useViewState, useWorkspaceQuery, useWorkspaceRefresh } from './shared';
import type { Hold } from './types';

export function HoldsWorkspace() {
  const role = useAuthStore(state => state.user?.role);
  const staff = role === 'admin' || role === 'librarian';
  const { params, set, page } = useViewState();
  const status = params.get('status') || (staff ? 'ready' : 'all');
  const search = params.get('q') || '';
  const query = useWorkspaceQuery<Hold[] | { docs: Hold[]; totalDocs: number; totalPages: number; page: number }>('holds', staff ? '/reservations' : '/reservations/my', staff ? { page, limit: 15, status: status === 'all' ? undefined : status } : {});
  const refresh = useWorkspaceRefresh();
  const [error, setError] = useState<string | null>(null); const [busy, setBusy] = useState<string | null>(null);
  const records = list(query.data).filter(hold => !search || `${hold.book?.title} ${hold.member?.name} ${hold.member?.memberId}`.toLowerCase().includes(search.toLowerCase()));
  const collect = async (hold: Hold) => { setBusy(hold._id); setError(null); try { await api.patch(`/reservations/${hold._id}/collect`, hold.assignedCopy?._id ? { copyId: hold.assignedCopy._id } : {}); refresh(); } catch (err) { setError(message(err)); } finally { setBusy(null); } };
  return <><PageHeader title={staff ? 'Holds & pickups' : 'My holds'} description={staff ? 'Fulfil ready reservations before their pickup windows close.' : 'Track your place in line and collect ready books before they expire.'} action={staff ? <ActionLink href="/dashboard/circulation" icon="arrows-swap" primary>Open service desk</ActionLink> : <ActionLink href="/dashboard/books" icon="search">Find a book</ActionLink>} /><InlineError error={error} /><Panel><div className="ws-toolbar"><SearchField value={search} onSearch={value => set({ q: value || null, page: 1 })} placeholder={staff ? 'Title or patron…' : 'Search your holds…'} label="Search holds" />{staff && <div className="ws-tabs">{['ready', 'pending', 'expired', 'all'].map(item => <button type="button" key={item} aria-pressed={status === item} onClick={() => set({ status: item === 'all' ? null : item, page: 1 })}>{item === 'all' ? 'All' : item}</button>)}</div>}</div><QueryState query={query} hasData={records.length > 0} empty={<Empty title={staff ? 'No holds need attention' : 'No holds yet'}>{staff ? 'Ready pickups and waiting reservations will appear here.' : 'Reserve a title from the catalog when you find something you want to read.'}</Empty>}><div className="ws-table-wrap"><table className="ws-table"><thead><tr><th>Title</th>{staff && <th>Patron</th>}<th>Position or shelf</th><th>Pickup window</th><th>Status</th>{staff && <th>Action</th>}</tr></thead><tbody>{records.map(hold => <tr key={hold._id}><td><RecordIdentity title={hold.book?.title || 'Untitled book'} subtitle={hold.book?.isbn} cover={hold.book?.coverImage} /></td>{staff && <td>{hold.member?.name || '—'}<small>{hold.member?.memberId || hold.member?.email}</small></td>}<td>{hold.status === 'pending' ? hold.position ? `Position ${hold.position}` : 'Waiting for copy' : hold.assignedCopy?.shelfLocation || '—'}</td><td>{hold.expiresAt ? date(hold.expiresAt, true) : '—'}</td><td><Status value={hold.status} /></td>{staff && <td>{hold.status === 'ready' ? <Button size="sm" variant="primary" isLoading={busy === hold._id} onClick={() => collect(hold)}>Collect</Button> : <span className="ws-note">No action</span>}</td>}</tr>)}</tbody></table></div>{staff && query.data && !Array.isArray(query.data) && <Pagination page={page} pages={query.data.totalPages} total={query.data.totalDocs} onChange={next => set({ page: next })} size={15} />}</QueryState></Panel></>;
}
