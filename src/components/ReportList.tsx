'use client';
import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { api } from '@/lib/client';
import { Badge } from './Shell';
import { CATEGORIES, STATUSES, type HazardReport } from '@/lib/types';
// compact = dashboard preview (3 latest, no filters); full = My Complaints page.
export default function ReportList({ userId, compact = false }: { userId: string; compact?: boolean }) {
  const [rows, setRows] = useState<HazardReport[] | null>(null), [q, setQ] = useState(''), [st, setSt] = useState(''), [cat, setCat] = useState(''), [from, setFrom] = useState('');
  const reduceMotion = useReducedMotion();
  useEffect(() => { api<HazardReport[]>('/api/reports?userId=' + userId).then(setRows).catch(() => setRows([])); }, [userId]);
  if (!rows) return <p>Loading…</p>;
  const f = rows.filter((r) => (compact || ((!st || r.status === st) && (!cat || r.category === cat) && (!from || r.createdAt.slice(0, 10) >= from) && (r.title + r.id + r.location).toLowerCase().includes(q.toLowerCase()))));
  const shown = compact ? f.slice(0, 3) : f;
  return (
    <div>
      {!compact && <div className="mb-4 grid gap-2 md:grid-cols-4" data-tour="complaint-status-filter">
        <input aria-label="Search" placeholder="Search ID, title, location" className="inp" value={q} onChange={(e) => setQ(e.target.value)} />
        <select aria-label="Category" className="inp" value={cat} onChange={(e) => setCat(e.target.value)}><option value="">All categories</option>{CATEGORIES.map((s) => <option key={s}>{s}</option>)}</select>
        <select aria-label="Status" className="inp" value={st} onChange={(e) => setSt(e.target.value)}><option value="">All statuses</option>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
        <input aria-label="Submitted on or after" type="date" className="inp" value={from} onChange={(e) => setFrom(e.target.value)} />
      </div>}
      {shown.length === 0 && <p className="text-slate-500">No reports found.</p>}
      <ul className="space-y-3">{shown.map((r) => (
        <motion.li key={r.id} layout className="card" whileHover={reduceMotion ? undefined : { y: -2 }} transition={{ duration: reduceMotion ? 0 : .16 }}>
          <div className="flex flex-wrap items-center gap-2"><h2>{r.title}</h2><Badge text={r.status} /><Badge text={r.severity} /></div>
          <p className="report-meta text-sm text-slate-600"><span>{r.id}</span><span>{r.category}</span><span>{r.location}</span><time dateTime={r.createdAt}>{new Date(r.createdAt).toLocaleDateString('en-IN')}</time></p>
          <ol className="history-list" aria-label="Status history">{r.history.map((h, index) => <li key={h.at + h.status}><span className="history-step" aria-hidden="true">{index + 1}</span><span className="history-entry"><strong>{h.status}</strong><time dateTime={h.at}>{new Date(h.at).toLocaleString('en-IN')}</time>{h.note && <small>{h.note}</small>}</span></li>)}</ol>
          {(r.image || r.media?.url) && <img src={r.media?.url ?? r.image} alt={`Attachment for ${r.title}`} className="mt-2 max-h-40 rounded border" />}
          {r.adminNote && <p className="mt-1 text-sm">Admin note: {r.adminNote}</p>}
        </motion.li>))}</ul>
    </div>
  );
}
