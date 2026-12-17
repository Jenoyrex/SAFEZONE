'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import Shell from '@/components/Shell';
import ReportList from '@/components/ReportList';
import { api } from '@/lib/client';
import type { HazardReport, User } from '@/lib/types';
import { ArrowRight, MapPin } from 'lucide-react';
function Dash({ u }: { u: User }) {
  const [r, setR] = useState<HazardReport[]>([]);
  useEffect(() => { api<HazardReport[]>('/api/reports?userId=' + u.id).then(setR).catch(() => {}); }, [u.id]);
  const stats: [string, number][] = [['Submitted', r.length], ['Open', r.filter((x) => x.status !== 'Resolved' && x.status !== 'Rejected').length], ['Resolved', r.filter((x) => x.status === 'Resolved').length]];
  return (<div><p className="eyebrow">Your community</p><div className="citizen-welcome"><div><h1>Good to see you, {u.name.split(' ')[0]}</h1><p className="page-subtitle">See how your reports are progressing and let the city know what needs attention.</p></div><Link className="btn" href="/citizen/report">Report a hazard <ArrowRight size={16} /></Link></div>
    <dl className="stats-strip">{stats.map(([l, v]) => <div key={l}><dt>{l}</dt><dd>{v}</dd></div>)}</dl>
    <div className="section-heading"><h2>Recent report activity</h2><Link className="text-sm underline" href="/citizen/complaints">View all complaints</Link></div>
    <div className="activity-panel"><ReportList userId={u.id} compact /></div>
    <Link href="/citizen/nearby" className="nearby-link"><span className="nearby-icon"><MapPin size={17} /></span><span><strong>Explore nearby hazards</strong><small>See reported issues on the Mysuru sample map.</small></span><ArrowRight size={17} /></Link></div>);
}
export default function Citizen() { return <Shell role="citizen">{(u) => <Dash u={u} />}</Shell>; }
