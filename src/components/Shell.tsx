'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Activity, BarChart3, Bell, Building2, Check, ClipboardList, FilePlus, LayoutDashboard, ListChecks, MapPin, Menu, ShieldCheck, User as UserIcon, Wrench, X, CircleHelp } from 'lucide-react';
import { api, useUser } from '@/lib/client';
import type { HazardAlert, Role, User } from '@/lib/types';
import ProductTour from '@/components/ProductTour';

const NAV: Record<Role, [string, string][]> = {
  citizen: [['/citizen', 'Overview'], ['/citizen/report', 'Report a Hazard'], ['/citizen/nearby', 'Nearby Hazards'], ['/citizen/complaints', 'My Complaints'], ['/citizen/profile', 'Profile']],
  admin: [['/admin', 'Overview'], ['/admin/monitoring', 'Live Monitoring'], ['/admin/alerts', 'Hazard Alerts'], ['/admin/reports', 'Manage Reports'], ['/admin/maintenance', 'Maintenance'], ['/admin/locations', 'Locations'], ['/admin/analytics', 'Analytics'], ['/admin/profile', 'Profile']],
};
const ICONS = { '/citizen': LayoutDashboard, '/citizen/report': FilePlus, '/citizen/nearby': MapPin, '/citizen/complaints': ListChecks, '/citizen/profile': UserIcon, '/admin': LayoutDashboard, '/admin/monitoring': Activity, '/admin/alerts': Bell, '/admin/reports': ClipboardList, '/admin/maintenance': Wrench, '/admin/locations': Building2, '/admin/analytics': BarChart3, '/admin/profile': UserIcon } as const;
export function Badge({ text }: { text: string }) {
  const c = /Critical|High|Rejected/.test(text) ? 'badge-danger' : /Warning|Medium|Pending|Active/.test(text) ? 'badge-warning' : /Resolved|Normal|Low|Completed/.test(text) ? 'badge-success' : 'badge-info';
  return <span className={'badge ' + c}><span className="badge-dot" aria-hidden="true" />{text}</span>;
}
export default function Shell({ role, children }: { role: Role; children: (u: User) => React.ReactNode }) {
  const user = useUser(role), path = usePathname(), router = useRouter();
  const reduceMotion = useReducedMotion();
  const [open, setOpen] = useState(0), [menu, setMenu] = useState(false);
  useEffect(() => { if (role === 'admin') api<HazardAlert[]>('/api/alerts').then((a) => setOpen(a.filter((x) => x.status === 'Active').length)).catch(() => {}); }, [role, path]);
  useEffect(() => { setMenu(false); }, [path]);
  useEffect(() => { if (!menu) return; const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') setMenu(false); }; window.addEventListener('keydown', onKey); return () => window.removeEventListener('keydown', onKey); }, [menu]);
  if (!user) return <div className="loading-screen"><span className="loading-mark"><ShieldCheck size={20} /></span><p>Preparing your SafeZone…</p></div>;
  const links = <ul className="nav-list">{NAV[role].map(([h, l]) => { const I = ICONS[h as keyof typeof ICONS]; const active = path === h || (h !== '/admin' && h !== '/citizen' && path.startsWith(h + '/')); return <li key={h}><Link href={h} data-tour={h === '/citizen/report' ? 'report-link' : undefined} aria-current={active ? 'page' : undefined} className={'nav-link ' + (active ? 'active' : '')}><I size={18} strokeWidth={1.8} aria-hidden="true" /><span>{l}</span>{h === '/admin/alerts' && open > 0 && <span className="nav-count">{open}</span>}{active && <Check className="nav-check" size={15} aria-hidden="true" />}</Link></li>; })}</ul>;
  const account = <div className="account-link"><span className="avatar">{user.name.trim().charAt(0).toUpperCase()}</span><span className="account-copy"><strong>{user.name}</strong><small>{role === 'admin' ? 'City authority' : 'Citizen account'}</small></span><UserIcon size={16} /></div>;
  const replay = () => window.dispatchEvent(new Event('safezone-replay-tour'));
  const help = <button className="logout-button help-button" onClick={replay}><CircleHelp size={16} /> Help · Take a Tour</button>;
  const logout = <button className="logout-button" onClick={() => { localStorage.removeItem('sz_user'); router.push('/login'); }}>Sign out</button>;
  const brand = <Link className="brand-lockup" href={role === 'admin' ? '/admin' : '/citizen'}><span className="brand-mark"><ShieldCheck size={19} /></span><span>SafeZone</span></Link>;
  return <div className="app-shell">
    <header className="mobile-bar">{brand}<span className="mobile-role">{role === 'admin' ? 'Operations' : 'Citizen'}</span><button className="icon-button mobile-menu-button" aria-label={menu ? 'Close navigation menu' : 'Open navigation menu'} aria-expanded={menu} aria-controls="mobile-navigation" onClick={() => setMenu(!menu)}>{menu ? <X size={20} /> : <Menu size={20} />}</button></header>
    <aside className="sidebar"><div className="desktop-brand">{brand}</div><div className="nav-caption">{role === 'admin' ? 'OPERATIONS' : 'YOUR SAFEZONE'}</div>{links}<div className="sidebar-spacer" /><div className="sidebar-bottom">{account}<div className="demo-label"><span className="demo-indicator" />Demo environment</div>{help}{logout}</div></aside>
    {menu && <button className="mobile-scrim" aria-label="Close navigation menu" onClick={() => setMenu(false)} />}
    <aside id="mobile-navigation" className={'mobile-drawer ' + (menu ? 'is-open' : '')} aria-hidden={!menu} inert={!menu}><div className="drawer-top">{brand}<button className="icon-button" aria-label="Close navigation menu" onClick={() => setMenu(false)}><X size={20} /></button></div><div className="nav-caption">{role === 'admin' ? 'OPERATIONS' : 'YOUR SAFEZONE'}</div>{links}<div className="sidebar-bottom">{account}{help}{logout}</div></aside>
    {role === 'citizen' && <nav className="mobile-bottom-nav" aria-label="Citizen navigation">{NAV.citizen.slice(0, 4).map(([h, l]) => { const I = ICONS[h as keyof typeof ICONS]; const active = path === h || (h !== '/citizen' && path.startsWith(h + '/')); return <Link key={h} href={h} aria-current={active ? 'page' : undefined} data-tour={h === '/citizen/report' ? 'report-link' : undefined}><I size={19} /><span>{l === 'Nearby Hazards' ? 'Nearby' : l === 'Report a Hazard' ? 'Report' : l === 'My Complaints' ? 'Reports' : 'Home'}</span></Link>; })}</nav>}
    <motion.main id="main" className="main-content" initial={reduceMotion ? false : { opacity: 0, y: 9 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduceMotion ? 0 : .28, ease: [.2, .7, .2, 1] }}><div className="content-frame">{children(user)}</div></motion.main>
    <ProductTour key={user.id + ':' + role} user={user} />
  </div>;
}
