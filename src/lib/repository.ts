import type { MaintenanceTask, NewTask, Status, TaskStatus, HazardAlert, HazardReport, NewReport, PublicLocation, SensorReading, SensorType } from './types';
import { ALERT_COOLDOWN_MS, evaluate, THRESHOLDS } from './config';

// Contract a MongoDB provider must implement (see MONGODB_HANDOFF.md).
export interface SafeZoneRepository {
  listLocations(): Promise<PublicLocation[]>;
  listReports(): Promise<HazardReport[]>;
  getReport(id: string): Promise<HazardReport | undefined>;
  createReport(r: NewReport, userId: string): Promise<HazardReport>;
  updateReport(id: string, p: { status?: Status; assignee?: string; adminNote?: string }): Promise<HazardReport | undefined>;
  createLocation(l: Omit<PublicLocation, 'id'>): Promise<PublicLocation>;
  updateLocation(id: string, p: Partial<Omit<PublicLocation, 'id'>>): Promise<PublicLocation | undefined>;
  listTasks(): Promise<MaintenanceTask[]>;
  createTask(t: NewTask): Promise<MaintenanceTask>;
  updateTask(id: string, p: Partial<NewTask>): Promise<MaintenanceTask | undefined>;
  deleteTask(id: string): Promise<boolean>;
  listAlerts(): Promise<HazardAlert[]>;
  updateAlert(id: string, status: HazardAlert['status']): Promise<HazardAlert | undefined>;
  getSensors(): Promise<{ readings: SensorReading[]; history: Record<string, { at: string; value: number }[]> }>;
  tickSensors(): Promise<void>;
  resetSensors(): Promise<void>;
}

const LOCS: PublicLocation[] = [
  { id: 'l1', name: 'KR Circle Bus Stop', area: 'Central Mysuru', type: 'Transit', lat: 12.3055, lng: 76.6535 },
  { id: 'l2', name: 'Devaraja Market', area: 'Devaraja Mohalla', type: 'Market', lat: 12.31, lng: 76.649 },
  { id: 'l3', name: 'Kukkarahalli Lake Park', area: 'Vijayanagar', type: 'Park', lat: 12.305, lng: 76.633 },
  { id: 'l4', name: 'Palace Road Pedestrian Zone', area: 'Mysuru Palace', type: 'Pedestrian', lat: 12.3052, lng: 76.6552 },
  { id: 'l5', name: 'Railway Station Plaza', area: 'Station Road', type: 'Transit', lat: 12.312, lng: 76.642 },
];
const SEED: Record<SensorType, number[]> = { light: [60, 25, 70, 80, 8], crowd: [40, 82, 30, 60, 92], noise: [62, 78, 45, 58, 88], aqi: [70, 110, 50, 80, 160] };
const ago = (d: number) => new Date(Date.now() - d * 864e5).toISOString();
const rid = () => 'SZ-' + Math.random().toString(36).slice(2, 7).toUpperCase();

function seedReports(): HazardReport[] {
  const rows: [string, HazardReport['category'], number, HazardReport['severity'], Status, string, string, number][] = [
    ['Streetlight out near bus stop', 'Streetlight', 0, 'High', 'Assigned', 'u-cit', 'KR Circle Bus Stop', 6],
    ['Deep pothole on Palace Road', 'Road/Pothole', 3, 'High', 'In Progress', 'u-cit', 'Palace Road Pedestrian Zone', 9],
    ['Garbage piled near market gate', 'Garbage', 1, 'Medium', 'Pending Review', 'u-cit', 'Devaraja Market', 1],
    ['Broken footpath tiles', 'Footpath', 2, 'Low', 'Resolved', 'u-cit', 'Kukkarahalli Lake Park', 20],
    ['Blocked drain after rain', 'Drainage', 4, 'Medium', 'Approved', 'u-other', 'Railway Station Plaza', 3],
    ['Loud construction at night', 'Noise', 4, 'Medium', 'Pending Review', 'u-other', 'Railway Station Plaza', 2],
    ['Overcrowded entrance', 'Crowd', 1, 'High', 'Rejected', 'u-other', 'Devaraja Market', 12],
    ['Smoke from waste burning', 'Air Quality', 2, 'High', 'Pending Review', 'u-other', 'Kukkarahalli Lake Park', 1],
  ];
  return rows.map(([title, category, li, severity, status, userId, location, d], i) => ({
    id: `SZ-${1001 + i}`, title, category, description: `${title}. Sample demo report for ${location}.`, location, area: LOCS[li].area,
    severity, status, userId, createdAt: ago(d), updatedAt: ago(Math.max(0, d - 1)), assignee: status === 'Assigned' || status === 'In Progress' ? 'Team A (Roads & Lights)' : undefined,
    history: [{ status: 'Pending Review', at: ago(d) }, ...(status !== 'Pending Review' ? [{ status, at: ago(Math.max(0, d - 1)) }] : [])],
  }));
}

export class DemoSafeZoneRepository implements SafeZoneRepository {
  private reports = seedReports();
  private alerts: HazardAlert[] = [];
  private cur = new Map<string, number>();
  private hist = new Map<string, { at: string; value: number }[]>();
  constructor() { this.resetSensorsSync(); }

  private resetSensorsSync() {
    this.alerts = []; this.cur.clear(); this.hist.clear();
    (Object.keys(SEED) as SensorType[]).forEach((t) => LOCS.forEach((l, i) => this.setValue(l.id, t, SEED[t][i])));
  }
  private setValue(lid: string, t: SensorType, v: number) {
    const k = `${lid}:${t}`, at = new Date().toISOString();
    this.cur.set(k, v);
    this.hist.set(k, [...(this.hist.get(k) ?? []), { at, value: v }].slice(-30));
    this.raise(lid, t, v);
  }
  // Alert deduplication: one open alert per location+sensor (updated in place, severity can escalate);
  // after resolve, a cooldown prevents immediate re-alerting.
  private raise(lid: string, t: SensorType, v: number) {
    const sev = evaluate(t, v);
    if (!sev) return;
    const th = THRESHOLDS[t], now = new Date().toISOString();
    const open = this.alerts.find((a) => a.locationId === lid && a.type === t && a.status !== 'Resolved');
    if (open) { open.value = v; open.updatedAt = now; if (sev === 'Critical') open.severity = 'Critical'; return; }
    const last = this.alerts.filter((a) => a.locationId === lid && a.type === t).pop();
    if (last && Date.now() - Date.parse(last.updatedAt) < ALERT_COOLDOWN_MS) return;
    this.alerts.push({ id: 'AL-' + (this.alerts.length + 1), locationId: lid, type: t, severity: sev, value: v, threshold: sev === 'Critical' ? th.crit : th.warn, status: 'Active', at: now, updatedAt: now });
  }
  async listLocations() { return LOCS; }
  async listReports() { return [...this.reports].sort((a, b) => b.createdAt.localeCompare(a.createdAt)); }
  async getReport(id: string) { return this.reports.find((r) => r.id === id); }
  async createReport(r: NewReport, userId: string) {
    const now = new Date().toISOString();
    const rep: HazardReport = { ...r, id: rid(), status: 'Pending Review', userId, createdAt: now, updatedAt: now, history: [{ status: 'Pending Review', at: now }] };
    this.reports.push(rep); return rep;
  }
  async updateReport(id: string, p: { status?: Status; assignee?: string; adminNote?: string }) {
    const r = this.reports.find((x) => x.id === id); if (!r) return undefined;
    const now = new Date().toISOString();
    if (p.assignee !== undefined) r.assignee = p.assignee;
    if (p.adminNote !== undefined) r.adminNote = p.adminNote;
    if (p.status && p.status !== r.status) { r.status = p.status; r.history.push({ status: p.status, at: now, note: p.adminNote }); }
    r.updatedAt = now; return r;
  }
  async createLocation(l: Omit<PublicLocation, 'id'>) { const x = { ...l, id: 'l' + (LOCS.length + 1) }; LOCS.push(x); return x; }
  async updateLocation(id: string, p: Partial<Omit<PublicLocation, 'id'>>) {
    const l = LOCS.find((x) => x.id === id); if (!l) return undefined;
    const old = l.name; Object.assign(l, p);
    if (p.name && p.name !== old) { this.reports.forEach((r) => { if (r.location === old) r.location = l.name; }); this.tasks.forEach((t) => { if (t.location === old) t.location = l.name; }); }
    return l;
  }
  private tasks: MaintenanceTask[] = [
    { id: 'MT-1', title: 'Replace failed streetlight lamp', description: 'Lamp out at bus stop shelter.', location: 'KR Circle Bus Stop', priority: 'High', assignee: 'Team A (Roads & Lights)', status: 'In Progress', reportId: 'SZ-1001', createdAt: ago(5), dueDate: ago(-2) },
    { id: 'MT-2', title: 'Fill pothole', description: 'Cold-mix patch on Palace Road.', location: 'Palace Road Pedestrian Zone', priority: 'High', assignee: 'Team A (Roads & Lights)', status: 'Assigned', reportId: 'SZ-1002', createdAt: ago(8), dueDate: ago(1) },
    { id: 'MT-3', title: 'Clear blocked drain', description: 'Remove debris at station plaza drain.', location: 'Railway Station Plaza', priority: 'Medium', assignee: '', status: 'Pending', reportId: 'SZ-1005', createdAt: ago(2), dueDate: ago(-5) },
  ];
  async listTasks() { return this.tasks; }
  // Task status is mirrored onto the linked complaint so citizens see progress.
  private async sync(t: MaintenanceTask) {
    const m: Partial<Record<TaskStatus, Status>> = { Assigned: 'Assigned', 'In Progress': 'In Progress', Completed: 'Resolved' };
    if (t.reportId && m[t.status]) await this.updateReport(t.reportId, { status: m[t.status], assignee: t.assignee || undefined, adminNote: t.status === 'Completed' ? 'Maintenance task completed.' : undefined });
  }
  async createTask(t: NewTask) { const x = { ...t, id: 'MT-' + Date.now().toString(36).toUpperCase(), createdAt: new Date().toISOString() }; this.tasks.push(x); await this.sync(x); return x; }
  async updateTask(id: string, p: Partial<NewTask>) { const x = this.tasks.find((t) => t.id === id); if (!x) return undefined; Object.assign(x, p); await this.sync(x); return x; }
  async deleteTask(id: string) { const n = this.tasks.length; this.tasks = this.tasks.filter((t) => t.id !== id); return this.tasks.length < n; }
  async listAlerts() { return [...this.alerts].reverse(); }
  async updateAlert(id: string, status: HazardAlert['status']) {
    const a = this.alerts.find((x) => x.id === id); if (!a) return undefined;
    a.status = status; a.updatedAt = new Date().toISOString(); return a;
  }
  async getSensors() {
    const readings: SensorReading[] = [];
    this.cur.forEach((value, k) => { const [locationId, type] = k.split(':'); readings.push({ locationId, type: type as SensorType, value, at: this.hist.get(k)!.slice(-1)[0].at }); });
    return { readings, history: Object.fromEntries(this.hist) };
  }
  // Simulation: bounded random walk per sensor.
  async tickSensors() {
    this.cur.forEach((v, k) => {
      const [lid, t] = k.split(':') as [string, SensorType];
      const step = t === 'aqi' ? 8 : t === 'light' ? 6 : 5;
      const nv = Math.max(0, Math.min(t === 'light' ? 100 : t === 'aqi' ? 300 : t === 'noise' ? 120 : 100, Math.round(v + (Math.random() - 0.5) * 2 * step)));
      this.setValue(lid, t, nv);
    });
  }
  async resetSensors() { this.resetSensorsSync(); }
}
const g = globalThis as unknown as { __sz?: SafeZoneRepository };
export const repo: SafeZoneRepository = g.__sz ?? (g.__sz = new DemoSafeZoneRepository());
