import { NextRequest, NextResponse } from 'next/server';
import { repo } from '@/lib/repository';
import { parseTask } from './validate';
export const dynamic = 'force-dynamic';
export const GET = async () => NextResponse.json(await repo.listTasks());
export async function POST(req: NextRequest) {
  const p = parseTask(await req.json().catch(() => ({})), false);
  if ('error' in p) return NextResponse.json({ error: p.error }, { status: 400 });
  return NextResponse.json(await repo.createTask(p.value as never), { status: 201 });
}
