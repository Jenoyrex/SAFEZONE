'use client';

import { useCallback, useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import type { Role, User } from '@/lib/types';

type TourStep = { title: string; copy: string; path: string; target?: string; reportStep?: number };
const CITIZEN: TourStep[] = [
  { title: 'Welcome to SafeZone', copy: 'Report public-space hazards and follow their progress as the community responds.', path: '/citizen' },
  { title: 'Your dashboard', copy: 'These summaries show submitted, open and resolved reports, with recent activity below.', path: '/citizen', target: '.stats-strip' },
  { title: 'Report a hazard', copy: 'Start a report when you notice an issue that needs a city team’s attention.', path: '/citizen', target: '[data-tour="report-link"]' },
  { title: 'Choose hazard details', copy: 'Add a clear title, category and description. Set severity to help the city prioritize.', path: '/citizen/report', target: '#report-category', reportStep: 0 },
  { title: 'Add a photo', copy: 'Camera access is requested only when you tap Open Camera. You can also choose an existing gallery photo.', path: '/citizen/report', target: '[aria-label="Report photo"]', reportStep: 2 },
  { title: 'Add your location', copy: 'GPS is optional. Review the accuracy, adjust the map pin, or enter a place manually.', path: '/citizen/report', target: '.location-permission-card', reportStep: 1 },
  { title: 'Submit your report', copy: 'Review your details and submit. A confirmation appears before you can track its status.', path: '/citizen/report', target: '.report-form-actions', reportStep: 2 },
  { title: 'Track your complaints', copy: 'Filter your submitted reports and read each report’s status history here.', path: '/citizen/complaints', target: '[data-tour="complaint-status-filter"]' },
  { title: 'Explore nearby hazards', copy: 'Explore reports on the map and open a marker for more details.', path: '/citizen/nearby', target: '.leaflet-container' },
  { title: 'You’re ready!', copy: 'You can replay this tour later from Help in the navigation.', path: '/citizen' },
];
const ADMIN: TourStep[] = [
  { title: 'Welcome to the Admin Portal', copy: 'This demo portal brings reports, simulated sensor signals and response work together.', path: '/admin' },
  { title: 'Admin dashboard', copy: 'Review report totals, response status and active alert summaries.', path: '/admin', target: '.metric-grid' },
  { title: 'Live IoT monitoring', copy: 'Sensor readings are simulated in this demo. Compare current values and trends against the shown thresholds.', path: '/admin/monitoring', target: '[data-tour="monitoring-readings"]' },
  { title: 'Alerts and severity', copy: 'Filter alerts by warning or critical severity, then acknowledge or resolve them.', path: '/admin/alerts', target: 'select[aria-label="Severity"]' },
  { title: 'Review citizen reports', copy: 'Search and filter reports, then review their location and submitted details.', path: '/admin/reports', target: '.report-filters' },
  { title: 'Assign and resolve', copy: 'Set a response status, assign a team and add an internal note before saving.', path: '/admin/reports', target: '[aria-label="Status"]' },
  { title: 'Maintenance tasks', copy: 'Create, assign and update maintenance tasks, optionally linking a citizen report.', path: '/admin/maintenance', target: '[aria-label="Task form"]' },
  { title: 'Locations', copy: 'Review the demo locations and use the map to inspect their current report risk.', path: '/admin/locations', target: '[aria-label="Location form"]' },
  { title: 'Analytics and exports', copy: 'Filter the charts by date and category, then export the matching report rows as CSV.', path: '/admin/analytics', target: '[data-tour="analytics-controls"]' },
  { title: 'You’re ready!', copy: 'You can replay this tour later from Help in the navigation.', path: '/admin' },
];
const STORAGE_PREFIX = 'safezone-onboarding-v1:';
const getKey = (user: User) => STORAGE_PREFIX + encodeURIComponent(user.id || user.email.trim().toLowerCase()) + ':' + user.role;

export default function ProductTour({ user }: { user: User }) {
  const path = usePathname();
  const router = useRouter();
  const key = getKey(user);
  const steps = user.role === 'admin' ? ADMIN : CITIZEN;
  const [step, setStep] = useState<number | null>(null);
  const [targetRect, setTargetRect] = useState<DOMRect | null>(null);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    const completed = localStorage.getItem(key) === 'done';
    const activeKey = 'safezone-tour-active:' + key;
    if (completed) { sessionStorage.removeItem(activeKey); setStep(null); return; }
    const resume = sessionStorage.getItem(activeKey);
    if (resume !== null) setStep(Math.min(steps.length - 1, Math.max(0, Number(resume) || 0)));
    else { sessionStorage.setItem(activeKey, '0'); setStep(0); }
  }, [key, steps.length]);

  useEffect(() => {
    const restart = () => { localStorage.removeItem(key); sessionStorage.setItem('safezone-tour-active:' + key, '0'); setStep(0); router.push(user.role === 'admin' ? '/admin' : '/citizen'); };
    window.addEventListener('safezone-replay-tour', restart);
    return () => window.removeEventListener('safezone-replay-tour', restart);
  }, [key, router, user.role]);

  useEffect(() => {
    if (step === null) return;
    const focusTimer = setTimeout(() => document.querySelector<HTMLElement>('.tour-card .btn')?.focus(), 80);
    return () => clearTimeout(focusTimer);
  }, [step]);

  const current = step === null ? null : steps[step];
  useEffect(() => {
    if (!current) return;
    if (path !== current.path) { router.push(current.path); return; }
    let timer: ReturnType<typeof setTimeout>;
    let attempts = 0;
    if (current.reportStep !== undefined) {
      const selectReportStep = () => window.dispatchEvent(new CustomEvent('safezone-tour-report-step', { detail: current.reportStep }));
      selectReportStep();
      timer = setTimeout(selectReportStep, 250);
    }
    const find = () => {
      if (!current.target) { setTargetRect(null); setMissing(false); return; }
      const target = [...document.querySelectorAll<HTMLElement>(current.target)].find((el) => el.getClientRects().length > 0);
      if (!target && attempts++ < 8) { timer = setTimeout(find, 120); return; }
      if (!target) { setTargetRect(null); setMissing(true); return; }
      target.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
      setTargetRect(target.getBoundingClientRect()); setMissing(false);
    };
    const findTimer = setTimeout(find, 100);
    const update = () => { const el = current.target ? [...document.querySelectorAll<HTMLElement>(current.target)].find((item) => item.getClientRects().length > 0) : null; if (el) setTargetRect(el.getBoundingClientRect()); };
    window.addEventListener('resize', update); window.addEventListener('scroll', update, true);
    return () => { clearTimeout(timer); clearTimeout(findTimer); window.removeEventListener('resize', update); window.removeEventListener('scroll', update, true); };
  }, [current, path, router]);

  const advance = useCallback((next: number) => {
    const activeKey = 'safezone-tour-active:' + key;
    if (next < 0) return;
    if (next >= steps.length) { localStorage.setItem(key, 'done'); sessionStorage.removeItem(activeKey); setStep(null); return; }
    sessionStorage.setItem(activeKey, String(next)); setStep(next);
    if (steps[next].path !== path) router.push(steps[next].path);
  }, [key, path, router, steps]);
  if (!current) return null;
  return <div className="tour-layer" aria-live="polite">
    <div className={'tour-backdrop ' + (targetRect ? 'is-transparent' : '')} aria-hidden="true" />
    {targetRect && <div className="tour-spotlight" aria-hidden="true" style={{ top: Math.max(4, targetRect.top - 7), left: Math.max(4, targetRect.left - 7), width: targetRect.width + 14, height: targetRect.height + 14 }} />}
    <section className="tour-card" role="dialog" aria-modal="true" aria-labelledby="tour-title" aria-describedby="tour-copy" onKeyDown={(event) => {
      if (event.key === 'Escape') { event.preventDefault(); document.querySelector<HTMLButtonElement>('.tour-skip')?.click(); }
      if (event.key !== 'Tab') return;
      const items = [...(event.currentTarget.querySelectorAll<HTMLElement>('button:not([disabled])'))];
      const first = items[0], last = items.at(-1);
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    }}>
      <div className="tour-card-top"><span className="eyebrow">{user.role === 'admin' ? 'ADMIN WALKTHROUGH' : 'CITIZEN WALKTHROUGH'}</span><button type="button" className="tour-skip" onClick={() => advance(steps.length)}><X size={15} /> Skip Tutorial</button></div>
      <div className="tour-step-count">Step {step! + 1} of {steps.length}{missing ? ' · Overview' : ''}</div>
      <h2 id="tour-title">{current.title}</h2><p id="tour-copy">{current.copy}</p>
      <div className="tour-actions">{step! > 0 ? <button className="btn2" type="button" onClick={() => advance(step! - 1)}><ArrowLeft size={15} /> Back</button> : <span />}{step === steps.length - 1 ? <button className="btn" type="button" onClick={() => advance(steps.length)}>Finish <ArrowRight size={15} /></button> : <button className="btn" type="button" onClick={() => advance(step! + 1)}>Next <ArrowRight size={15} /></button>}</div>
    </section>
  </div>;
}
