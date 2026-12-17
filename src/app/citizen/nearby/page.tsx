'use client';
import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import Shell, { Badge } from '@/components/Shell';
import { api } from '@/lib/client';
import { CATEGORIES, SEVERITIES, STATUSES, type HazardReport, type PublicLocation } from '@/lib/types';
const MapView = dynamic(() => import('@/components/MapView'), { ssr: false, loading: () => <p className="p-4">Loading map…</p> });
export default function Nearby() {
  const [reps, setReps] = useState<HazardReport[] | null>(null), [locs, setLocs] = useState<PublicLocation[]>([]), [err, setErr] = useState('');
  const [q, setQ] = useState(''), [cat, setCat] = useState(''), [sev, setSev] = useState(''), [st, setSt] = useState(''), [sel, setSel] = useState<string | null>(null);
  const [me, setMe] = useState<[number, number] | null>(null), [geo, setGeo] = useState('');
  useEffect(() => { Promise.all([api<HazardReport[]>('/api/reports'), api<PublicLocation[]>('/api/locations')]).then(([r, l]) => { setReps(r); setLocs(l); }).catch((e) => setErr(e.message)); }, []);
  const locate = () => navigator.geolocation ? navigator.geolocation.getCurrentPosition((p) => { setMe([p.coords.latitude, p.coords.longitude]); setGeo('Showing your browser location.'); }, () => setGeo('Location permission denied — the map still works with sample locations.')) : setGeo('Geolocation is not supported.');
  if (err) return <Shell role="citizen">{() => <p role="alert" className="text-red-700">Could not load hazards: {err}</p>}</Shell>;
  const f = (reps ?? []).filter((r) => (!cat || r.category === cat) && (!sev || r.severity === sev) && (!st || r.status === st) && (r.title + r.location + r.area).toLowerCase().includes(q.toLowerCase()));
  const points = f.flatMap((r, i) => { const l = locs.find((x) => x.name === r.location); return l ? [{ id: r.id, lat: l.lat + (i % 3) * 0.0004, lng: l.lng + (i % 2) * 0.0004, title: r.title, severity: r.severity, detail: `${r.category} · ${r.location} · ${r.status} · ${new Date(r.createdAt).toLocaleDateString('en-IN')}` }] : []; });
  const chosen = f.find((r) => r.id === sel);
  const selectedLocation = chosen ? locs.find((l) => l.name === chosen.location) : undefined;
  const S = (l: string, v: string, set: (s: string) => void, o: readonly string[]) => <select aria-label={l} className="inp" value={v} onChange={(e) => set(e.target.value)}><option value="">All {l.toLowerCase()}</option>{o.map((x) => <option key={x}>{x}</option>)}</select>;
  return <Shell role="citizen">{() => (<div><h1 className="text-2xl font-bold">Nearby hazards</h1>
    <p className="mb-3 text-sm text-slate-600">Map points are demo sample locations in Mysuru, not live GPS or device data.</p>
    <div className="mb-3 grid gap-2 md:grid-cols-5"><input aria-label="Search" placeholder="Search title or location" className="inp" value={q} onChange={(e) => setQ(e.target.value)} />{S('Categories', cat, setCat, CATEGORIES)}{S('Severities', sev, setSev, SEVERITIES)}{S('Statuses', st, setSt, STATUSES)}<button className="btn2" onClick={locate}>Use my location</button></div>
    {geo && <p role="status" className="mb-2 text-sm">{geo}</p>}
    {!reps ? <p>Loading…</p> : <div className="grid gap-4 lg:grid-cols-2"><MapView points={points} me={me} onSelect={setSel} focus={selectedLocation ? [selectedLocation.lat, selectedLocation.lng] : null} />
      <div className="nearby-results">{f.length === 0 ? <p className="empty-state">No hazards match these filters.</p> : <ul className="divide-y divide-stone-300 border-y border-stone-300">{f.map((r) => <li key={r.id}><button aria-pressed={sel === r.id} className="w-full py-2 text-left" onClick={() => setSel(r.id)}><b>{r.title}</b> <Badge text={r.severity} /> <Badge text={r.status} /><br /><span className="text-sm text-slate-600">{r.category} · {r.location}</span></button></li>)}</ul>}
        {chosen && <section aria-label="Hazard detail" className="card mt-3"><h2 className="font-semibold">{chosen.title} ({chosen.id})</h2><p className="text-sm">{chosen.description}</p><p className="text-sm text-slate-600">{chosen.location}, {chosen.area} · {new Date(chosen.createdAt).toLocaleString('en-IN')}</p>{(chosen.image || chosen.media?.url) && <img src={chosen.media?.url ?? chosen.image} alt="Report attachment" className="mt-2 max-h-40 rounded border" />}{chosen.locationCoordinates && <p className="mt-2 text-xs text-slate-600">Reported coordinates: {chosen.locationCoordinates.latitude.toFixed(5)}, {chosen.locationCoordinates.longitude.toFixed(5)} · {chosen.locationCoordinates.source === 'gps' && chosen.locationCoordinates.accuracyMeters !== null ? `GPS ±${Math.round(chosen.locationCoordinates.accuracyMeters)} m` : 'map pin adjusted manually'}</p>}</section>}</div></div>}</div>)}</Shell>;
}
