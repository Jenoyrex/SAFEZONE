import { NextRequest, NextResponse } from 'next/server';
import { repo } from '@/lib/repository';
import { STATUSES } from '@/lib/types';
export const dynamic = 'force-dynamic';
type Ctx = { params: Promise<{ id: string }> };
export async function GET(_: NextRequest, { params }: Ctx) {
  const { id } = await params;
  const r = await repo.getReport(id);
  return r ? NextResponse.json(r) : NextResponse.json({ error: 'Report not found.' }, { status: 404 });
}
export async function PATCH(req: NextRequest, { params }: Ctx) {
  try {
    const { id } = await params;
    const b = await req.json();
    if (b.status && !STATUSES.includes(b.status)) return NextResponse.json({ error: 'Invalid status.' }, { status: 400 });
    const r = await repo.updateReport(id, { status: b.status, assignee: b.assignee, adminNote: b.adminNote });
    return r ? NextResponse.json(r) : NextResponse.json({ error: 'Report not found.' }, { status: 404 });
  } catch { return NextResponse.json({ error: 'Invalid request.' }, { status: 400 }); }
}
