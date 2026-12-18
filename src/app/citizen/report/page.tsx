'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Check, Crosshair, MapPin, ShieldCheck, Trash2 } from 'lucide-react';
import Shell from '@/components/Shell';
import ReportPhotoCapture, { type ReportPhoto } from '@/components/ReportPhotoCapture';
import { api } from '@/lib/client';
import { CATEGORIES, SEVERITIES } from '@/lib/types';
import type { ReportCoordinates } from '@/lib/types';

const STEP_LABELS = ['Details', 'Location', 'Photo & review'];
const MapView = dynamic(() => import('@/components/MapView'), { ssr: false, loading: () => <p className="p-4">Loading map…</p> });
type LocationState = 'idle' | 'locating' | 'located' | 'error';

export default function ReportForm() {
  const router = useRouter();
  const reduceMotion = useReducedMotion();
  const [step, setStep] = useState(0);
  const [f, setF] = useState({ title: '', category: 'Streetlight', description: '', location: '', area: '', severity: 'Medium' });
  const [photo, setPhoto] = useState<ReportPhoto | null>(null);
  const [coordinates, setCoordinates] = useState<ReportCoordinates | null>(null);
  const [locationState, setLocationState] = useState<LocationState>('idle');
  const [locationMessage, setLocationMessage] = useState('');
  const [err, setErr] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  useEffect(() => {
    const onTourStep = (event: Event) => { const targetStep = (event as CustomEvent<number>).detail; if (Number.isInteger(targetStep) && targetStep >= 0 && targetStep <= 2) setStep(targetStep); };
    window.addEventListener('safezone-tour-report-step', onTourStep);
    return () => window.removeEventListener('safezone-tour-report-step', onTourStep);
  }, []);
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });

  function validate(fields: Array<keyof typeof f>) {
    const errors: Record<string, string> = {};
    if (fields.includes('title') && f.title.trim().length < 5) errors.title = 'Title must be at least 5 characters.';
    if (fields.includes('description') && f.description.trim().length < 10) errors.description = 'Describe the hazard (10+ characters).';
    if (fields.includes('location') && !f.location.trim()) errors.location = 'Location is required.';
    if (fields.includes('area') && !f.area.trim()) errors.area = 'Area is required.';
    setErr((current) => ({ ...current, ...errors }));
    if (Object.keys(errors).length) document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
    return Object.keys(errors).length === 0;
  }

  function advance() {
    const fields = step === 0 ? ['title', 'description'] as const : ['location', 'area'] as const;
    if (validate([...fields])) { setErr({}); setStep((current) => Math.min(2, current + 1)); }
  }

  function locate() {
    setLocationMessage('');
    if (!navigator.geolocation) {
      setLocationState('error');
      setLocationMessage('Location detection is not supported by this browser. Enter a place name and area manually.');
      return;
    }
    setLocationState('locating');
    navigator.geolocation.getCurrentPosition((position) => {
      const found: ReportCoordinates = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        accuracyMeters: position.coords.accuracy,
        capturedAt: new Date(position.timestamp).toISOString(),
        source: 'gps',
      };
      setCoordinates(found);
      setLocationState('located');
      setLocationMessage(position.coords.accuracy > 100
        ? `Location detected with a wide accuracy range (±${Math.round(position.coords.accuracy)} m). You can adjust the pin or enter the place manually.`
        : 'Location detected. Check the pin and adjust it if needed.');
    }, (cause) => {
      setLocationState('error');
      if (cause.code === cause.PERMISSION_DENIED) setLocationMessage('Location permission was denied. You can still enter the place name and area manually.');
      else if (cause.code === cause.TIMEOUT) setLocationMessage('Location lookup timed out. Try again outdoors or enter the place manually.');
      else setLocationMessage('Your position is unavailable right now. Check device location services or enter the place manually.');
    }, { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 });
  }

  function adjustCoordinates(position: [number, number]) {
    setCoordinates({ latitude: position[0], longitude: position[1], accuracyMeters: null, capturedAt: new Date().toISOString(), source: 'map' });
    setLocationState('located');
    setLocationMessage('Pin adjusted on the map. Coordinates will be attached with manual map accuracy.');
  }

  async function submit(uid: string) {
    if (!validate(['title', 'description', 'location', 'area'])) { setStep(f.title.trim().length < 5 || f.description.trim().length < 10 ? 0 : 1); return; }
    setBusy(true); setMsg('');
    try {
      await api('/api/reports', {
        method: 'POST',
        body: JSON.stringify({
          ...f,
          image: photo?.dataUrl,
          imageMimeType: photo?.mimeType,
          imageSizeBytes: photo?.sizeBytes,
          locationCoordinates: coordinates ?? undefined,
          userId: uid,
        }),
      });
      setMsg('Report submitted!');
      setTimeout(() => router.push('/citizen/complaints'), 800);
    } catch (cause) {
      setMsg((cause as Error).message);
      setBusy(false);
    }
  }

  const field = (k: keyof typeof f, label: string, area = false) => (
    <label className="block text-sm" htmlFor={'report-' + k}>{label}{area
      ? <textarea id={'report-' + k} aria-invalid={Boolean(err[k])} aria-describedby={err[k] ? 'error-' + k : undefined} className="inp mt-1" rows={4} value={f[k]} onChange={set(k)} />
      : <input id={'report-' + k} aria-invalid={Boolean(err[k])} aria-describedby={err[k] ? 'error-' + k : undefined} className="inp mt-1" value={f[k]} onChange={set(k)} />}{err[k] && <span id={'error-' + k} role="alert" className="field-error">{err[k]}</span>}</label>
  );

  return <Shell role="citizen">{(u) => (
    <div className="report-page"><p className="eyebrow">Community signal · {String(step + 1).padStart(2, '0')} / 03</p><h1>Report a hazard</h1><p className="page-subtitle">A few clear details help the right city team respond.</p>
      <section className="report-form-card" aria-label="Hazard report form">
        <ol className="report-stepper" aria-label="Report progress">{STEP_LABELS.map((label, index) => <li key={label} aria-current={step === index ? 'step' : undefined} className={step >= index ? 'complete' : ''}><span>{step > index ? <Check size={13} /> : index + 1}</span><small>{label}</small></li>)}</ol>
        <div className="report-progress-track" aria-hidden="true"><motion.div initial={false} animate={{ scaleX: (step + 1) / STEP_LABELS.length }} transition={{ duration: reduceMotion ? 0 : .28, ease: [.2, .7, .2, 1] }} /></div>
        <AnimatePresence mode="wait" initial={false}><motion.section key={step} className="report-step" initial={reduceMotion ? false : { opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={reduceMotion ? { opacity: 0 } : { opacity: 0, x: -12 }} transition={{ duration: reduceMotion ? 0 : .2 }}>
          {step === 0 && <><div className="report-step-heading"><span className="step-art"><ShieldCheck size={19} /></span><div><h2>What did you notice?</h2><p>Describe the issue in plain language.</p></div></div>{field('title', 'Hazard title')}<label className="block text-sm" htmlFor="report-category">Category<select id="report-category" className="inp mt-1" value={f.category} onChange={set('category')}>{CATEGORIES.map((category) => <option key={category}>{category}</option>)}</select></label>{field('description', 'Description', true)}</>}
          {step === 1 && <><div className="report-step-heading"><span className="step-art blue"><MapPin size={19} /></span><div><h2>Where is it?</h2><p>Use a recognizable place and nearby area.</p></div></div>
            <div className="location-permission-card"><div><strong>Attach your current location</strong><p>Only requested when you press the button. If attached, coordinates, accuracy and capture time go with this report.</p></div><button type="button" className="btn" onClick={locate} disabled={locationState === 'locating'}><Crosshair size={16} />{locationState === 'locating' ? 'Finding you…' : coordinates ? 'Refresh My Location' : 'Use My Current Location'}</button></div>
            {locationState === 'locating' && <p className="location-status" role="status">Waiting for your device location…</p>}
            {locationMessage && <p className={`location-status ${locationState === 'error' ? 'location-error' : coordinates?.accuracyMeters && coordinates.accuracyMeters > 100 ? 'location-warning' : 'location-success'}`} role={locationState === 'error' ? 'alert' : 'status'}>{locationMessage}</p>}
            {coordinates && <div className="location-map-card"><div className="location-map-heading"><div><strong>{coordinates.source === 'gps' ? 'Detected position' : 'Adjusted report pin'}</strong><span>{coordinates.latitude.toFixed(6)}, {coordinates.longitude.toFixed(6)}</span></div><button type="button" className="icon-button location-clear" onClick={() => { setCoordinates(null); setLocationState('idle'); setLocationMessage('Coordinates removed. Your manually entered place details will still be attached.'); }} aria-label="Remove GPS coordinates"><Trash2 size={16} /></button></div><MapView points={[]} me={null} focus={[coordinates.latitude, coordinates.longitude]} locationMarker={[coordinates.latitude, coordinates.longitude]} onLocationChange={adjustCoordinates} /><p className="map-adjust-hint">Tap the map or drag the pin to fine-tune the report location.</p><p className="location-capture-meta">{coordinates.accuracyMeters === null ? 'Map adjusted manually · accuracy not measured' : `GPS accuracy ±${Math.round(coordinates.accuracyMeters)} m`} · captured {new Date(coordinates.capturedAt).toLocaleString()}</p></div>}
            {field('location', 'Place name or address')}{field('area', 'Area / locality')}<p className="manual-location-note">GPS is optional. Without it, only the place name and area you enter above are included.</p><label className="block text-sm" htmlFor="report-severity">Severity<select id="report-severity" className="inp mt-1" value={f.severity} onChange={set('severity')}>{SEVERITIES.map((severity) => <option key={severity}>{severity}</option>)}</select></label>
          </>}
          {step === 2 && <><div className="report-step-heading"><span className="step-art yellow"><MapPin size={19} /></span><div><h2>Review your report</h2><p>Check the details and add a photo if it helps explain the hazard.</p></div></div><div className="report-review"><span className="review-kicker">REPORT SUMMARY</span><strong>{f.title}</strong><p>{f.description}</p><div><span>{f.category}</span><span>{f.location} · {f.area}</span><span>Severity: {f.severity}</span>{coordinates && <span>Coordinates: {coordinates.latitude.toFixed(5)}, {coordinates.longitude.toFixed(5)}</span>}</div></div><ReportPhotoCapture onChange={setPhoto} /><p className="demo-storage-note">The demo retains the compressed photo in memory and loses it when the server restarts.</p></>}
        </motion.section></AnimatePresence>
        {msg && <p role="status" className="form-message">{msg}</p>}
        <div className="report-form-actions">{step > 0 ? <button className="btn2" type="button" onClick={() => { setErr({}); setStep((current) => current - 1); }}><ArrowLeft size={15} /> Back</button> : <button className="btn2" type="button" onClick={() => router.push('/citizen')}>Cancel</button>}{step < 2 ? <button className="btn" type="button" onClick={advance}>Continue <ArrowRight size={16} /></button> : <button className="btn" type="button" disabled={busy} onClick={() => submit(u.id)}>{busy ? 'Submitting…' : 'Submit report'} <ArrowRight size={16} /></button>}</div>
      </section>
    </div>)}</Shell>;
}
