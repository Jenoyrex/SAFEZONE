import { NextRequest, NextResponse } from 'next/server';
import { repo } from '@/lib/repository';
import { computeAnalytics } from '@/lib/analytics';
export const dynamic = 'force-dynamic';
export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams;
  const d = (k: string) => { const v = q.get(k); return v && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : undefined; };
  return NextResponse.json(computeAnalytics(await repo.listReports(), await repo.listAlerts(), await repo.listTasks(), { from: d('from'), to: d('to'), category: q.get('category') || undefined }));
}
