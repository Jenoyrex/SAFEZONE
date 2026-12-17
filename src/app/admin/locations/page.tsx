'use client';
import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import Shell, { Badge } from '@/components/Shell';
import { api } from '@/lib/client';
import type { HazardAlert, HazardReport, PublicLocation } from '@/lib/types';
const MapView = dynamic(() => import('@/components/MapView'), { ssr: false, loading: () => <p className="p-4">Loading map…</p> });
const TYPES = ['Transit', 'Market', 'Park', 'Pedestrian', 'Other'];
const BLANK = { name: '', area: '', type: 'Other', lat: '12.3052', lng: '76.6552' };
export default function Locations() {
  const [locs, setLocs] = useState<PublicLocation[] | null>(null), [reps, setReps] = useState<HazardReport[]>([]), [al, setAl] = useState<HazardAlert[]>([]), [q, setQ] = useState(''), [ty, setTy] = useState('');
  const [f, setF] = useState(BLANK), [editing, setEditing] = useState<string | null>(null), [msg, setMsg] = useState(''), [focus, setFocus] = useState<[number, number] | null>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const load = () => { api<PublicLocation[]>('/api/locations').then(setLocs).catch((e) => setMsg(e.message)); api<HazardReport[]>('/api/reports').then(setReps).catch(() => {}); api<HazardAlert[]>('/api/alerts').then(setAl).catch(() => {}); };
  useEffect(load, []);
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });
  async function save() {
    try { await api(editing ? '/api/locations/' + editing : '/api/locations', { method: editing ? 'PATCH' : 'POST', body: JSON.stringify({ ...f, lat: Number(f.lat), lng: Number(f.lng) }) }); setMsg(editing ? 'Location updated.' : 'Location added.'); setF(BLANK); setEditing(null); load(); }
    catch (e) { setMsg((e as Error).message); }
  }
  // Risk rule: High = active Critical alert or unresolved High report; Medium = any active alert or unresolved report; else Low.
  const risk = (l: PublicLocation) => { const open = reps.filter((r) => r.location === l.name && r.status !== 'Resolved' && r.status !== 'Rejected'); const act = al.filter((a) => a.locationId === l.id && a.status !== 'Resolved');
    return { open: open.length, alerts: act.length, level: (act.some((a) => a.severity === 'Critical') || open.some((r) => r.severity === 'High') ? 'High' : act.length || open.length ? 'Medium' : 'Low') as 'Low' | 'Medium' | 'High' }; };
  const rows = (locs ?? []).filter((l) => (!ty || l.type === ty) && (l.name + l.area).toLowerCase().includes(q.toLowerCase()));
  const points = (locs ?? []).map((l) => { const r = risk(l); return { id: l.id, lat: l.lat, lng: l.lng, title: l.name, severity: r.level, detail: `${l.type} · ${l.area} · ${r.open} open reports · ${r.alerts} active alerts (risk ${r.level})` }; });
  return <Shell role="admin">{() => (<div><h1>Locations</h1><p className="mb-4 text-sm text-slate-600">Sample/demo locations in Mysuru. Map marker size and colour show risk level.</p>
    <section aria-label="Location form" className="mb-4 grid gap-3 border border-stone-300 bg-white p-4 md:grid-cols-6">
      <label className="text-sm md:col-span-2">Name<input className="inp mt-1" value={f.name} onChange={set('name')} /></label><label className="text-sm md:col-span-2">Area<input className="inp mt-1" value={f.area} onChange={set('area')} /></label>
      <label className="text-sm md:col-span-2">Type<select className="inp mt-1" value={f.type} onChange={set('type')}>{TYPES.map((t) => <option key={t}>{t}</option>)}</select></label>
      <label className="text-sm md:col-span-2">Latitude<input className="inp mt-1" inputMode="decimal" value={f.lat} onChange={set('lat')} /></label><label className="text-sm md:col-span-2">Longitude<input className="inp mt-1" inputMode="decimal" value={f.lng} onChange={set('lng')} /></label>
      <div className="flex items-end gap-2 md:col-span-2"><button className="btn" onClick={save}>{editing ? 'Update location' : 'Add location'}</button>{editing && <button className="btn2" onClick={() => { setEditing(null); setF(BLANK); }}>Cancel</button>}</div></section>
    {msg && <p role="status" className="mb-2 text-sm">{msg}</p>}
    <div className="mb-3 grid gap-2 md:grid-cols-3"><input aria-label="Search locations" placeholder="Search name or area" className="inp md:col-span-2" value={q} onChange={(e) => setQ(e.target.value)} /><select aria-label="Type filter" className="inp" value={ty} onChange={(e) => setTy(e.target.value)}><option value="">All types</option>{TYPES.map((t) => <option key={t}>{t}</option>)}</select></div>
    {!locs ? <p>Loading…</p> : rows.length === 0 ? <p className="text-slate-500">No locations match.</p> : <div className="overflow-x-auto"><table className="tbl"><thead className="text-left"><tr><th>Location (sample)</th><th>Area</th><th>Type</th><th>Open reports</th><th>Active alerts</th><th>Risk</th><th>Actions</th></tr></thead><tbody>{rows.map((l) => { const r = risk(l); return (<tr key={l.id} className="border-t border-stone-200"><td>{l.name}</td><td>{l.area}</td><td>{l.type}</td><td>{r.open}</td><td>{r.alerts}</td><td><Badge text={r.level} /></td>
      <td className="whitespace-nowrap"><button className="btn2 mr-1" onClick={() => { setEditing(l.id); setF({ name: l.name, area: l.area, type: l.type, lat: String(l.lat), lng: String(l.lng) }); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>Edit</button><button className="btn2" onClick={() => { setFocus([l.lat, l.lng]); mapRef.current?.scrollIntoView({ behavior: 'smooth' }); }}>Open on map</button></td></tr>); })}</tbody></table></div>}
    <div ref={mapRef} className="mt-5"><h2 className="mb-2">Map</h2><MapView points={points} me={null} focus={focus} /></div></div>)}</Shell>;
}
