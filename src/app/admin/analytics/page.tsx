'use client';
import { useEffect, useState } from 'react';
import { Bar, BarChart, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import Shell from '@/components/Shell';
import { api } from '@/lib/client';
import { CATEGORIES, type HazardReport, type SensorReading } from '@/lib/types';
import type { computeAnalytics } from '@/lib/analytics';
type A = ReturnType<typeof computeAnalytics>;
function Chart({ title, data, xl, yl }: { title: string; data: { name: string; count: number }[]; xl: string; yl: string }) {
  return (<section className="h-64 border border-stone-300 bg-white p-3"><h2 className="text-sm font-semibold">{title}</h2>
    {data.length === 0 ? <p className="text-sm text-slate-500">No data for this filter.</p> : <ResponsiveContainer width="100%" height="85%"><BarChart data={data}><XAxis dataKey="name" fontSize={10} label={{ value: xl, position: 'insideBottom', offset: -2, fontSize: 10 }} /><YAxis allowDecimals={false} label={{ value: yl, angle: -90, position: 'insideLeft', fontSize: 10 }} /><Tooltip /><Legend /><Bar name="Reports" dataKey="count" fill="#b45309" /></BarChart></ResponsiveContainer>}
    <p className="sr-only">{title}: {data.map((d) => `${d.name} ${d.count}`).join(', ')}</p></section>);
}
export default function Analytics() {
  const [a, setA] = useState<A | null>(null), [err, setErr] = useState(''), [from, setFrom] = useState(''), [to, setTo] = useState(''), [cat, setCat] = useState('');
  const [hist, setHist] = useState<{ at: string; value: number }[]>([]);
  useEffect(() => { api<A>(`/api/analytics?from=${from}&to=${to}&category=${encodeURIComponent(cat)}`).then(setA).catch((e) => setErr(e.message)); }, [from, to, cat]);
  useEffect(() => { api<{ history: Record<string, { at: string; value: number }[]> }>('/api/sensors').then((s) => setHist(s.history['l5:noise'] ?? [])).catch(() => {}); }, []);
  function csv() {
    if (!a) return;
    const q = (v: string | undefined) => `"${(v ?? '').replace(/"/g, '""')}"`;
    const rows = a.reports.map((r: HazardReport) => [r.id, r.title, r.category, r.severity, r.status, r.location, r.createdAt, r.updatedAt, r.assignee].map(q).join(','));
    const url = URL.createObjectURL(new Blob([['id,title,category,severity,status,location,createdAt,updatedAt,assignee', ...rows].join('\n')], { type: 'text/csv' }));
    const l = document.createElement('a'); l.href = url; l.download = 'safezone-reports.csv'; l.click(); URL.revokeObjectURL(url);
  }
  if (err) return <Shell role="admin">{() => <p role="alert" className="text-red-700">Could not load analytics: {err}</p>}</Shell>;
  return <Shell role="admin">{() => (<div><h1 className="mb-3 text-2xl font-bold">Analytics</h1>
    <div className="mb-3 flex flex-wrap items-end gap-2" data-tour="analytics-controls"><label className="text-sm">From<input type="date" className="inp" value={from} onChange={(e) => setFrom(e.target.value)} /></label><label className="text-sm">To<input type="date" className="inp" value={to} onChange={(e) => setTo(e.target.value)} /></label>
      <label className="text-sm">Category<select className="inp" value={cat} onChange={(e) => setCat(e.target.value)}><option value="">All</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></label><button className="btn" onClick={csv}>Export CSV</button></div>
    {!a ? <p>Loading…</p> : <>
      <p className="mb-3 text-sm">{a.totals.reports} reports · {a.totals.pending} pending · {a.totals.inProgress} in progress · {a.totals.resolved} resolved · {a.totals.unresolved} unresolved · {a.totals.alerts} sensor alerts · average resolution {a.avgResolutionDays} days</p>
      <div className="grid gap-3 md:grid-cols-2"><Chart title="Weekly reports (week starting)" data={a.weekly} xl="Week" yl="Reports" /><Chart title="Monthly reports" data={a.monthly} xl="Month" yl="Reports" /><Chart title="By category" data={a.byCategory} xl="Category" yl="Reports" /><Chart title="By severity" data={a.bySeverity} xl="Severity" yl="Reports" />
        <Chart title="Resolved vs unresolved" data={[{ name: 'Resolved', count: a.totals.resolved }, { name: 'Unresolved', count: a.totals.unresolved }]} xl="State" yl="Reports" /><Chart title="By location" data={a.byLocation} xl="Location" yl="Reports" />
        <section className="h-64 border border-stone-300 bg-white p-3 md:col-span-2"><h2 className="text-sm font-semibold">Simulated noise history – Railway Station Plaza (dB)</h2><ResponsiveContainer width="100%" height="85%"><LineChart data={hist as unknown as SensorReading[]}><XAxis dataKey="at" tickFormatter={(v) => new Date(v).toLocaleTimeString('en-IN')} fontSize={10} /><YAxis label={{ value: 'dB', angle: -90, position: 'insideLeft' }} /><Tooltip /><Line name="Noise (dB)" dataKey="value" stroke="#b45309" dot={false} /></LineChart></ResponsiveContainer></section></div></>}</div>)}</Shell>;
}
