'use client';
import { useEffect, useState } from 'react';
import Shell, { Badge } from '@/components/Shell';
import { api } from '@/lib/client';
import { THRESHOLDS } from '@/lib/config';
import type { HazardAlert, PublicLocation } from '@/lib/types';
export default function Alerts() {
  const [rows, setRows] = useState<HazardAlert[] | null>(null), [locations, setLocations] = useState<PublicLocation[]>([]), [st, setSt] = useState(''), [sv, setSv] = useState('');
  const load = () => api<HazardAlert[]>('/api/alerts').then(setRows).catch(() => setRows([]));
  useEffect(() => { load(); api<PublicLocation[]>('/api/locations').then(setLocations).catch(() => {}); }, []);
  const set = async (id: string, status: string) => { await api('/api/alerts/' + id, { method: 'PATCH', body: JSON.stringify({ status }) }); load(); };
  const f = (rows ?? []).filter((a) => (!st || a.status === st) && (!sv || a.severity === sv)).sort((a, b) => a.severity === b.severity ? Date.parse(b.at) - Date.parse(a.at) : a.severity === 'Critical' ? -1 : 1);
  return <Shell role="admin">{() => (<div><h1 className="mb-3 text-2xl font-bold">Alert centre</h1>
    <div className="mb-3 flex gap-2"><select aria-label="Status" className="inp w-40" value={st} onChange={(e) => setSt(e.target.value)}><option value="">All status</option><option>Active</option><option>Acknowledged</option><option>Resolved</option></select>
      <select aria-label="Severity" className="inp w-40" value={sv} onChange={(e) => setSv(e.target.value)}><option value="">All severity</option><option>Warning</option><option>Critical</option></select></div>
    {!rows ? <p>Loading…</p> : f.length === 0 ? <p className="text-slate-500">No alerts.</p> :
      <ul className="space-y-2">{f.map((a) => (<li key={a.id} className="alert-row card flex flex-wrap items-center gap-2"><div className="alert-row-copy"><div className="flex flex-wrap items-center gap-2"><Badge text={a.severity} /><Badge text={a.status} /><strong>{THRESHOLDS[a.type].label}</strong></div>
        <span className="text-sm">{locations.find((l) => l.id === a.locationId)?.name ?? a.locationId} · {a.value} {THRESHOLDS[a.type].unit} · threshold {a.threshold}</span><time className="text-xs text-slate-500" dateTime={a.at}>{new Date(a.at).toLocaleString('en-IN')}</time></div>
        {a.status === 'Active' && <button className="btn2" onClick={() => set(a.id, 'Acknowledged')}>Acknowledge</button>}
        {a.status !== 'Resolved' ? <button className="btn2" onClick={() => set(a.id, 'Resolved')}>Resolve</button> : <button className="btn2" onClick={() => set(a.id, 'Active')}>Reopen</button>}</li>))}</ul>}</div>)}</Shell>;
}
