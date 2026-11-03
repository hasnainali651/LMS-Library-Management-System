'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { Icon, type IconName } from '@/components/ui/Icon';
import { Modal } from '@/components/ui/Modal';
import { NotificationDrawer } from '@/components/layout/NotificationDrawer';
import { VerificationBanner } from '@/components/layout/VerificationBanner';
import { useSocketEvents } from '@/hooks/useSocketEvents';
import { SearchField } from './shared';
import '@/styles/workspace.css';

type NavLink = { label: string; href: string; icon: IconName };
type Group = { label: string; links: NavLink[] };
const service: Group = { label: 'Daily work', links: [
  { label: 'Today', href: '/dashboard', icon: 'grid' },
  { label: 'Service desk', href: '/dashboard/circulation', icon: 'arrows-swap' },
  { label: 'Holds & pickups', href: '/dashboard/reservations', icon: 'bookmark' },
  { label: 'Overdue', href: '/dashboard/overdue', icon: 'clock' },
] };
const collection: Group = { label: 'Library', links: [
  { label: 'Patrons', href: '/dashboard/members', icon: 'users' },
  { label: 'Catalog', href: '/dashboard/books', icon: 'library' },
  { label: 'Acquisitions', href: '/dashboard/acquisitions', icon: 'package' },
  { label: 'Shelf audit', href: '/dashboard/shelf-audit', icon: 'scan' },
] };
const administration: Group = { label: 'Management', links: [
  { label: 'Reports', href: '/dashboard/analytics', icon: 'chart' },
  { label: 'Fines & payments', href: '/dashboard/fines', icon: 'receipt' },
  { label: 'Staff', href: '/dashboard/users', icon: 'user-cog' },
  { label: 'Policies & settings', href: '/dashboard/settings', icon: 'sliders' },
  { label: 'Audit trail', href: '/dashboard/audit-log', icon: 'shield-check' },
] };
const personal: Group = { label: 'Your library', links: [
  { label: 'My library', href: '/dashboard', icon: 'home' },
  { label: 'Find books', href: '/dashboard/books', icon: 'search' },
  { label: 'My loans', href: '/dashboard/my-books', icon: 'book-open' },
  { label: 'My holds', href: '/dashboard/reservations', icon: 'bookmark' },
  { label: 'Charges', href: '/dashboard/fines', icon: 'receipt' },
  { label: 'Borrowing history', href: '/dashboard/history', icon: 'history' },
] };

export function WorkspaceShell({ children }: { children: React.ReactNode }) {
  useSocketEvents();
  const { user, logout } = useAuthStore();
  const pathname = usePathname();
  const router = useRouter();
  const [navigationOpen, setNavigationOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const role = user?.role || 'student';
  const groups = role === 'student' ? [personal] : role === 'admin' ? [service, collection, administration] : [service, collection];
  const links = groups.flatMap(group => group.links);
  const active = (href: string) => href === '/dashboard' ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
  const current = links.find(link => active(link.href))?.label || (pathname.endsWith('/profile') ? 'Your account' : 'Library');
  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); setSearchOpen(open => !open); }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);
  const navigation = <nav className="ws-nav" aria-label="Library navigation">{groups.map(group => <div className="ws-nav-group" key={group.label}><p>{group.label}</p>{group.links.map(link => <Link key={link.href} href={link.href} onClick={() => setNavigationOpen(false)} aria-current={active(link.href) ? 'page' : undefined}><Icon name={link.icon} />{link.label}</Link>)}</div>)}</nav>;

  return <div className="ws-shell">
    <a className="ws-skip" href="#workspace-content">Skip to workspace</a>
    <aside className="ws-sidebar"><Link className="ws-brand" href="/dashboard"><Image src="/nextgen_lms.png" width={34} height={34} alt="" /><span><strong>NextGen LMS</strong><small>{role === 'student' ? 'Your reading room' : 'Library workspace'}</small></span></Link>{navigation}<Link href="/dashboard/profile" className="ws-sidebar-footer"><span className="ws-initial">{user?.name?.charAt(0) || 'L'}</span><span><strong>{user?.name?.split(' ')[0] || 'Library account'}</strong><small>{role === 'student' ? 'Patron' : role === 'admin' ? 'Administrator' : 'Librarian'} · Your account</small></span></Link></aside>
    <div className="ws-main"><header className="ws-topbar"><button className="ws-icon-button ws-mobile-menu" onClick={() => setNavigationOpen(true)} aria-label="Open library navigation"><Icon name="grid" /></button><div className="ws-topbar-context"><span>Library</span><Icon name="chevron-right" /><strong>{current}</strong></div><div className="ws-topbar-actions"><button className="ws-command-trigger" onClick={() => setSearchOpen(true)} aria-label="Search library or navigate"><Icon name="search" /><span>Find in your library</span><kbd>Ctrl K</kbd></button><button className="ws-icon-button" onClick={() => setNotificationsOpen(true)} aria-label={`Notifications${unread ? `, ${unread} unread` : ''}`}><Icon name={unread ? 'bell-ring' : 'bell'} /></button><button className="ws-icon-button" onClick={async () => { await logout(); router.push('/login'); }} aria-label="Sign out"><Icon name="logout" /></button></div></header><VerificationBanner /><main id="workspace-content" tabIndex={-1} className="ws-content">{children}</main></div>
    <Modal open={navigationOpen} onOpenChange={setNavigationOpen} title="Your library" description="Choose a workspace"><div className="ws-mobile-nav">{navigation}<Link className="ws-action" href="/dashboard/profile" onClick={() => setNavigationOpen(false)}>Your account</Link></div></Modal>
    <Modal open={searchOpen} onOpenChange={setSearchOpen} title="Find in your library" description="Search the catalog or open a workspace"><SearchField value="" placeholder="Title, author or ISBN…" onSearch={query => { setSearchOpen(false); router.push(`/dashboard/books?q=${encodeURIComponent(query)}`); }} /><div className="ws-command-list">{links.map(link => <Link key={link.href} href={link.href} onClick={() => setSearchOpen(false)}><span>{link.label}</span><Icon name="arrow-right" /></Link>)}</div></Modal>
    <NotificationDrawer open={notificationsOpen} onOpenChange={setNotificationsOpen} onUnreadCountChange={setUnread} />
  </div>;
}
