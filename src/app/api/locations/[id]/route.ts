import { NextRequest, NextResponse } from 'next/server';
import { repo } from '@/lib/repository';
import { parseLocation } from '../validate';
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const p = parseLocation(await req.json().catch(() => ({})), true);
  if ('error' in p) return NextResponse.json({ error: p.error }, { status: 400 });
  const l = await repo.updateLocation(id, p.value);
  return l ? NextResponse.json(l) : NextResponse.json({ error: 'Location not found.' }, { status: 404 });
}
