import { SEVERITIES, TASK_STATUSES, type NewTask } from '@/lib/types';
// Shared by POST and PATCH so validation lives in one place. Returns error text or parsed value.
export function parseTask(b: Record<string, unknown>, partial: boolean): { error: string } | { value: Partial<NewTask> } {
  const s = (k: string) => (typeof b[k] === 'string' ? (b[k] as string).trim() : undefined);
  const v: Partial<NewTask> = {};
  if (!partial || b.title !== undefined) { if ((s('title') ?? '').length < 3) return { error: 'Title must be at least 3 characters.' }; v.title = s('title'); }
  if (!partial || b.location !== undefined) { if (!s('location')) return { error: 'Location is required.' }; v.location = s('location'); }
  if (!partial || b.dueDate !== undefined) { if (!/^\d{4}-\d{2}-\d{2}/.test(s('dueDate') ?? '')) return { error: 'Due date is required (YYYY-MM-DD).' }; v.dueDate = s('dueDate'); }
  if (b.priority !== undefined || !partial) { if (!(SEVERITIES as readonly string[]).includes(s('priority') ?? '')) return { error: 'Invalid priority.' }; v.priority = s('priority') as NewTask['priority']; }
  if (b.status !== undefined || !partial) { if (!(TASK_STATUSES as readonly string[]).includes(s('status') ?? '')) return { error: 'Invalid status.' }; v.status = s('status') as NewTask['status']; }
  if (b.description !== undefined || !partial) v.description = s('description') ?? '';
  if (b.assignee !== undefined || !partial) v.assignee = s('assignee') ?? '';
  if (b.reportId !== undefined) v.reportId = s('reportId') || undefined;
  return { value: v };
}
