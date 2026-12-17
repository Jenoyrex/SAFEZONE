'use client';
import { useEffect, useState } from 'react';
import Shell, { Badge } from '@/components/Shell';
import { useConfirm } from '@/components/ConfirmDialog';
import { api } from '@/lib/client';
import { SEVERITIES, STATUSES, type HazardReport, type Severity, type Status } from '@/lib/types';
export default function Reports() {
  const { ask, dialog } = useConfirm();
  const [rows, setRows] = useState<HazardReport[] | null>(null), [q, setQ] = useState(''), [statusFilter, setStatusFilter] = useState(''), [severityFilter, setSeverityFilter] = useState(''), [msg, setMsg] = useState('');
  const [ed, setEd] = useState<Record<string, { status?: Status; assignee?: string; adminNote?: string }>>({});
  const load = () => api<HazardReport[]>('/api/reports').then(setRows).catch((e) => setMsg(e.message));
  useEffect(() => { load(); }, []);
  async function save(r: HazardReport) {
    const p = ed[r.id]; if (!p) return;
    if ((p.status === 'Rejected' || p.status === 'Resolved') && !(await ask(`Mark ${r.id} as ${p.status}?`))) return;
    try { await api('/api/reports/' + r.id, { method: 'PATCH', body: JSON.stringify(p) }); setMsg(`${r.id} updated.`); setEd({ ...ed, [r.id]: {} }); load(); } catch (e) { setMsg((e as Error).message); }
  }
  const up = (id: string, k: string, v: string) => setEd({ ...ed, [id]: { ...ed[id], [k]: v } });
  if (!rows) return <Shell role="admin">{() => <p>Loading…</p>}</Shell>;
  const f = rows.filter((r) => (!statusFilter || r.status === statusFilter) && (!severityFilter || r.severity === severityFilter) && (r.id + r.title + r.category + r.location).toLowerCase().includes(q.toLowerCase()));
  return <Shell role="admin">{() => (<div><h1 className="mb-3 text-2xl font-bold">Citizen reports</h1>{dialog}
    <div className="report-filters"><input aria-label="Search reports" placeholder="Search ID, title, category, location" className="inp" value={q} onChange={(e) => setQ(e.target.value)} /><select aria-label="Filter by status" className="inp" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}><option value="">All statuses</option>{STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}</select><select aria-label="Filter by severity" className="inp" value={severityFilter} onChange={(e) => setSeverityFilter(e.target.value)}><option value="">All severities</option>{SEVERITIES.map((s: Severity) => <option key={s} value={s}>{s}</option>)}</select></div>
    {msg && <p role="status" className="mb-2 text-sm text-amber-800">{msg}</p>}
    {f.length === 0 && <p className="text-slate-500">No reports match.</p>}
    <div className="space-y-3">{f.map((r) => (<div key={r.id} className="card"><div className="flex flex-wrap gap-2"><b>{r.title}</b><Badge text={r.status} /><Badge text={r.severity} /></div>
      <p className="text-sm text-slate-600">{r.id} · {r.category} · {r.location} · {r.assignee ?? 'Unassigned'}</p>
      <div className="mt-2 grid gap-2 md:grid-cols-4">
        <select aria-label="Status" className="inp" value={ed[r.id]?.status ?? r.status} onChange={(e) => up(r.id, 'status', e.target.value)}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
        <input aria-label="Assignee" placeholder="Assign team" className="inp" defaultValue={r.assignee} onChange={(e) => up(r.id, 'assignee', e.target.value)} />
        <input aria-label="Admin note" placeholder="Admin note" className="inp" defaultValue={r.adminNote} onChange={(e) => up(r.id, 'adminNote', e.target.value)} />
        <button className="btn" onClick={() => save(r)}>Save</button></div></div>))}</div></div>)}</Shell>;
}
