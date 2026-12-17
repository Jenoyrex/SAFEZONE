import { NextRequest, NextResponse } from 'next/server';
import { repo } from '@/lib/repository';
export const dynamic = 'force-dynamic';
export const GET = async () => NextResponse.json(await repo.getSensors());
export async function POST(req: NextRequest) {
  const { action } = await req.json().catch(() => ({}));
  if (action === 'tick') await repo.tickSensors();
  else if (action === 'reset') await repo.resetSensors();
  else return NextResponse.json({ error: 'action must be tick or reset.' }, { status: 400 });
  return NextResponse.json({ ok: true });
}
