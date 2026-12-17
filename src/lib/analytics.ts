import type { HazardAlert, HazardReport, MaintenanceTask } from './types';
export interface Filters { from?: string; to?: string; category?: string }
const OPEN: string[] = ['Approved', 'Assigned', 'In Progress'];
// All analytics are computed here from live repository data (no static chart values).
export function computeAnalytics(all: HazardReport[], alerts: HazardAlert[], tasks: MaintenanceTask[], f: Filters) {
  const rs = all.filter((r) => (!f.category || r.category === f.category) && (!f.from || r.createdAt.slice(0, 10) >= f.from) && (!f.to || r.createdAt.slice(0, 10) <= f.to));
  const group = (fn: (r: HazardReport) => string) => { const m = new Map<string, number>(); rs.forEach((r) => m.set(fn(r), (m.get(fn(r)) ?? 0) + 1)); return [...m].map(([name, count]) => ({ name, count })); };
  const week = (r: HazardReport) => { const d = new Date(r.createdAt); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return d.toISOString().slice(0, 10); };
  const done = rs.filter((r) => r.status === 'Resolved');
  const days = done.length ? done.reduce((s, r) => s + Date.parse(r.updatedAt) - Date.parse(r.createdAt), 0) / done.length / 864e5 : 0;
  return {
    totals: { reports: rs.length, pending: rs.filter((r) => r.status === 'Pending Review').length, inProgress: rs.filter((r) => OPEN.includes(r.status)).length, resolved: done.length, unresolved: rs.filter((r) => r.status !== 'Resolved' && r.status !== 'Rejected').length, alerts: alerts.length, tasks: tasks.length },
    byCategory: group((r) => r.category), bySeverity: group((r) => r.severity), byStatus: group((r) => r.status), byLocation: group((r) => r.location).sort((a, b) => b.count - a.count),
    weekly: group(week).sort((a, b) => a.name.localeCompare(b.name)), monthly: group((r) => r.createdAt.slice(0, 7)).sort((a, b) => a.name.localeCompare(b.name)),
    avgResolutionDays: Math.round(days * 10) / 10, reports: rs,
  };
}
