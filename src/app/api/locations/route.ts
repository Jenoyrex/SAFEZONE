import { NextRequest, NextResponse } from 'next/server';
import { repo } from '@/lib/repository';
import { parseLocation } from './validate';
export const dynamic = 'force-dynamic';
export const GET = async () => NextResponse.json(await repo.listLocations());
export async function POST(req: NextRequest) {
  const p = parseLocation(await req.json().catch(() => ({})), false);
  if ('error' in p) return NextResponse.json({ error: p.error }, { status: 400 });
  return NextResponse.json(await repo.createLocation(p.value as Omit<import('@/lib/types').PublicLocation, 'id'>), { status: 201 });
}
