'use client';
import { useCallback, useEffect, useState } from 'react';
import { Line, LineChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from 'recharts';
import Shell, { Badge } from '@/components/Shell';
import { api } from '@/lib/client';
import { evaluate, THRESHOLDS } from '@/lib/config';
import type { PublicLocation, SensorReading, SensorType } from '@/lib/types';
type S = { readings: SensorReading[]; history: Record<string, { at: string; value: number }[]> };
export default function Monitoring() {
  const [s, setS] = useState<S | null>(null), [locs, setLocs] = useState<PublicLocation[]>([]), [run, setRun] = useState(true), [sel, setSel] = useState('l5:noise');
  const refresh = useCallback(() => api<S>('/api/sensors').then(setS).catch(() => {}), []);
  useEffect(() => { refresh(); api<PublicLocation[]>('/api/locations').then(setLocs).catch(() => {}); }, [refresh]);
  useEffect(() => {
    if (!run) return;
    const t = setInterval(() => api('/api/sensors', { method: 'POST', body: JSON.stringify({ action: 'tick' }) }).then(refresh).catch(() => {}), 5000);
    return () => clearInterval(t); // cleanup on unmount / pause
  }, [run, refresh]);
  const reset = () => api('/api/sensors', { method: 'POST', body: JSON.stringify({ action: 'reset' }) }).then(refresh);
  return <Shell role="admin">{() => (<div><h1 className="text-2xl font-bold">Live monitoring (simulated)</h1>
    <p className="mb-3 text-sm text-amber-700">Readings are simulated demo values, not from physical sensors. Thresholds: {(Object.keys(THRESHOLDS) as SensorType[]).map((t) => `${THRESHOLDS[t].label} warn ${THRESHOLDS[t].warn}/crit ${THRESHOLDS[t].crit} ${THRESHOLDS[t].unit}`).join(' · ')}</p>
    <div className="mb-3 flex gap-2"><button className="btn" onClick={() => setRun(!run)}>{run ? 'Pause' : 'Resume'}</button><button className="btn2" onClick={reset}>Reset to demo values</button></div>
    {!s ? <p>Loading…</p> : <>
      <div className="overflow-x-auto" data-tour="monitoring-readings"><table className="card w-full text-sm"><thead><tr className="text-left"><th>Location</th>{(Object.keys(THRESHOLDS) as SensorType[]).map((t) => <th key={t}>{THRESHOLDS[t].label}</th>)}</tr></thead><tbody>
        {locs.map((l) => (<tr key={l.id} className="border-t"><td className="py-2">{l.name}</td>{(Object.keys(THRESHOLDS) as SensorType[]).map((t) => { const r = s.readings.find((x) => x.locationId === l.id && x.type === t); return <td key={t}>{r && <button onClick={() => setSel(`${l.id}:${t}`)} className="text-left">{r.value} {THRESHOLDS[t].unit} <Badge text={evaluate(t, r.value) ?? 'Normal'} /></button>}</td>; })}</tr>))}</tbody></table></div>
      <div className="card mt-4 h-64"><p className="text-sm font-semibold">Trend: {sel} · updated {new Date(s.readings[0]?.at).toLocaleTimeString('en-IN')}</p>
        <ResponsiveContainer width="100%" height="85%"><LineChart data={s.history[sel] ?? []}><XAxis dataKey="at" tickFormatter={(v) => new Date(v).toLocaleTimeString('en-IN')} fontSize={10} /><YAxis /><Tooltip /><Line dataKey="value" stroke="#b45309" dot={false} /></LineChart></ResponsiveContainer></div></>}</div>)}</Shell>;
}
