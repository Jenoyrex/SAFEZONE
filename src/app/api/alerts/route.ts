import { NextResponse } from 'next/server';
import { repo } from '@/lib/repository';
export const dynamic = 'force-dynamic';
export const GET = async () => NextResponse.json(await repo.listAlerts());
