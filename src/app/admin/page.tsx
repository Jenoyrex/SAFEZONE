'use client';
import { useEffect, useState } from 'react';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import Link from 'next/link';
import Shell, { Badge } from '@/components/Shell';
import { api } from '@/lib/client';
import { STATUSES, type HazardAlert, type HazardReport } from '@/lib/types';
export default function Admin() {
  const [r, setR] = useState<HazardReport[]>([]), [a, setA] = useState<HazardAlert[]>([]);
  useEffect(() => { api<HazardReport[]>('/api/reports').then(setR).catch(() => {}); api<HazardAlert[]>('/api/alerts').then(setA).catch(() => {}); }, []);
  const data = STATUSES.map((s) => ({ status: s, count: r.filter((x) => x.status === s).length }));
  const kpi: [string, number][] = [['Total reports', r.length], ['Pending review', data[0].count], ['In progress', data[2].count + data[3].count], ['Resolved', data[4].count], ['Active alerts', a.filter((x) => x.status === 'Active').length]];
  const urgent = a.filter((x) => x.status === 'Active').sort((x, y) => (x.severity === y.severity ? 0 : x.severity === 'Critical' ? -1 : 1)).slice(0, 3);
  const recent = r.slice(0, 5);
  return <Shell role="admin">{() => (<div><p className="eyebrow">City operations · Mysuru demo</p><h1>Operations overview</h1><p className="page-subtitle">A current view of public reports, response work and sensor alerts.</p>
    <div className="metric-grid">{kpi.map(([l, v]) => <div key={l}><p>{l}</p><p>{v}</p></div>)}</div>
    <div className="admin-overview-grid"><section className="chart-panel"><h2>Reports by status</h2><ResponsiveContainer width="100%" height="88%"><BarChart data={data} margin={{ top: 4, right: 10, bottom: 4, left: -14 }}><XAxis dataKey="status" fontSize={10} tickLine={false} axisLine={false} /><YAxis allowDecimals={false} fontSize={11} tickLine={false} axisLine={false} /><Tooltip /><Bar dataKey="count" fill="#3478f6" radius={[5, 5, 0, 0]} /></BarChart></ResponsiveContainer></section>
      <section className="overview-list-panel"><div className="section-heading compact-heading"><h2>Priority alerts</h2><Link href="/admin/alerts">All alerts</Link></div>{urgent.length ? <ul className="overview-list">{urgent.map((alert) => <li key={alert.id}><span className="alert-mark" /><span className="overview-row-copy"><strong>{alert.severity} · {alert.type.toUpperCase()}</strong><small>{alert.locationId} · {alert.value} reading</small></span><Badge text={alert.status} /></li>)}</ul> : <p className="muted-copy">No active alerts right now.</p>}<Link className="overview-quick-link" href="/admin/monitoring">View live monitoring <span>→</span></Link></section></div>
    <section className="overview-list-panel recent-panel"><div className="section-heading compact-heading"><h2>Recent reports</h2><Link href="/admin/reports">Manage reports</Link></div>{recent.length ? <div className="overflow-x-auto"><table className="tbl"><thead><tr><th>Report</th><th>Location</th><th>Submitted</th><th>Status</th></tr></thead><tbody>{recent.map((report) => <tr key={report.id}><td><strong>{report.title}</strong><span className="table-subtext">{report.id} · {report.category}</span></td><td>{report.location}</td><td>{new Date(report.createdAt).toLocaleDateString('en-IN')}</td><td><Badge text={report.status} /></td></tr>)}</tbody></table></div> : <p className="muted-copy">No reports to show.</p>}</section>
    <div className="quick-links"><Link href="/admin/reports">Review reports <span>→</span></Link><Link href="/admin/maintenance">Assign maintenance <span>→</span></Link><Link href="/admin/analytics">Open analytics <span>→</span></Link></div>
  </div>)}</Shell>;
}
