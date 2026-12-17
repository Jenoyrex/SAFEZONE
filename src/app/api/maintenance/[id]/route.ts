import { NextRequest, NextResponse } from 'next/server';
import { repo } from '@/lib/repository';
import { parseTask } from '../validate';
type Ctx = { params: Promise<{ id: string }> };
export async function PATCH(req: NextRequest, { params }: Ctx) {
  const { id } = await params;
  const p = parseTask(await req.json().catch(() => ({})), true);
  if ('error' in p) return NextResponse.json({ error: p.error }, { status: 400 });
  const t = await repo.updateTask(id, p.value);
  return t ? NextResponse.json(t) : NextResponse.json({ error: 'Task not found.' }, { status: 404 });
}
export async function DELETE(_: NextRequest, { params }: Ctx) {
  const { id } = await params;
  return (await repo.deleteTask(id)) ? NextResponse.json({ ok: true }) : NextResponse.json({ error: 'Task not found.' }, { status: 404 });
}
