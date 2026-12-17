'use client';
import { useEffect, useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import Shell, { Badge } from '@/components/Shell';
import { useConfirm } from '@/components/ConfirmDialog';
import { api } from '@/lib/client';
import { SEVERITIES, TASK_STATUSES, type HazardReport, type MaintenanceTask } from '@/lib/types';
const EMPTY = { title: '', description: '', location: '', priority: 'Medium', assignee: '', status: 'Pending', dueDate: '', reportId: '' };
export default function Maintenance() {
  const { ask, dialog } = useConfirm();
  const [tasks, setTasks] = useState<MaintenanceTask[] | null>(null), [reps, setReps] = useState<HazardReport[]>([]), [q, setQ] = useState(''), [st, setSt] = useState('');
  const [f, setF] = useState(EMPTY), [editing, setEditing] = useState<string | null>(null), [msg, setMsg] = useState('');
  const load = () => api<MaintenanceTask[]>('/api/maintenance').then(setTasks).catch((e) => setMsg(e.message));
  useEffect(() => { load(); api<HazardReport[]>('/api/reports').then(setReps).catch(() => {}); }, []);
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });
  async function save() {
    try { await api(editing ? '/api/maintenance/' + editing : '/api/maintenance', { method: editing ? 'PATCH' : 'POST', body: JSON.stringify(f) }); setMsg(editing ? 'Task updated.' : 'Task created.'); setF(EMPTY); setEditing(null); load(); }
    catch (e) { setMsg((e as Error).message); }
  }
  async function del(t: MaintenanceTask) { if (!(await ask(`Delete task ${t.id}?`))) return; await api('/api/maintenance/' + t.id, { method: 'DELETE' }); setMsg('Task deleted.'); load(); }
  const today = new Date().toISOString().slice(0, 10);
  const rows = (tasks ?? []).filter((t) => (!st || t.status === st) && (t.id + t.title + t.location + t.assignee).toLowerCase().includes(q.toLowerCase()));
  return <Shell role="admin">{() => (<div><h1 className="mb-3 text-2xl font-bold">Maintenance</h1>{dialog}
    <section className="mb-5 grid gap-2 border border-stone-300 bg-white p-3 md:grid-cols-4" aria-label="Task form">
      <label className="text-sm md:col-span-2">Title<input className="inp mt-1" value={f.title} onChange={set('title')} /></label>
      <label className="text-sm">Location<input className="inp mt-1" value={f.location} onChange={set('location')} /></label>
      <label className="text-sm">Linked report<select className="inp mt-1" value={f.reportId} onChange={set('reportId')}><option value="">None</option>{reps.map((r) => <option key={r.id} value={r.id}>{r.id} – {r.title}</option>)}</select></label>
      <label className="text-sm md:col-span-2">Description<input className="inp mt-1" value={f.description} onChange={set('description')} /></label>
      <label className="text-sm">Assigned to<input className="inp mt-1" value={f.assignee} onChange={set('assignee')} /></label>
      <label className="text-sm">Due date<input type="date" className="inp mt-1" value={f.dueDate} onChange={set('dueDate')} /></label>
      <label className="text-sm">Priority<select className="inp mt-1" value={f.priority} onChange={set('priority')}>{SEVERITIES.map((s) => <option key={s}>{s}</option>)}</select></label>
      <label className="text-sm">Status<select className="inp mt-1" value={f.status} onChange={set('status')}>{TASK_STATUSES.map((s) => <option key={s}>{s}</option>)}</select></label>
      <div className="flex items-end gap-2"><button className="btn" onClick={save}>{editing ? 'Update task' : 'Create task'}</button>{editing && <button className="btn2" onClick={() => { setEditing(null); setF(EMPTY); }}>Cancel</button>}</div></section>
    {msg && <p role="status" className="mb-2 text-sm">{msg}</p>}
    <div className="mb-2 flex gap-2"><input aria-label="Search tasks" placeholder="Search tasks" className="inp" value={q} onChange={(e) => setQ(e.target.value)} /><select aria-label="Status filter" className="inp w-44" value={st} onChange={(e) => setSt(e.target.value)}><option value="">All statuses</option>{TASK_STATUSES.map((s) => <option key={s}>{s}</option>)}</select></div>
    {!tasks ? <p>Loading…</p> : rows.length === 0 ? <p className="text-slate-500">No tasks match.</p> :
      <div className="overflow-x-auto"><table className="tbl"><thead className="text-left"><tr><th className="py-2">Task</th><th>Location</th><th>Assigned</th><th>Priority</th><th>Due</th><th>Status</th><th>Report</th><th></th></tr></thead><tbody>
        {rows.map((t) => { const late = t.status !== 'Completed' && t.dueDate.slice(0, 10) < today; return (<tr key={t.id} className="border-t border-stone-200"><td className="py-2">{t.id} {t.title}</td><td>{t.location}</td><td>{t.assignee || 'Unassigned'}</td>
          <td>{t.priority === 'High' ? <b>High priority</b> : t.priority}</td><td>{t.dueDate.slice(0, 10)} {late && <span className="font-semibold text-red-700"><AlertTriangle className="inline h-4 w-4" aria-hidden /> Overdue</span>}</td><td><Badge text={t.status} /></td><td>{t.reportId ?? '—'}</td>
          <td className="whitespace-nowrap"><button className="btn2 mr-1" onClick={() => { setEditing(t.id); setF({ title: t.title, description: t.description, location: t.location, priority: t.priority, assignee: t.assignee, status: t.status, dueDate: t.dueDate.slice(0, 10), reportId: t.reportId ?? '' }); }}>Edit</button><button className="btn2" onClick={() => del(t)}>Delete</button></td></tr>); })}</tbody></table></div>}</div>)}</Shell>;
}
