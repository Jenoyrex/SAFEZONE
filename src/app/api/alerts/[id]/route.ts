import { NextRequest, NextResponse } from 'next/server';
import { repo } from '@/lib/repository';
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const { status } = await req.json();
    if (!['Active', 'Acknowledged', 'Resolved'].includes(status)) return NextResponse.json({ error: 'Invalid status.' }, { status: 400 });
    const a = await repo.updateAlert(id, status);
    return a ? NextResponse.json(a) : NextResponse.json({ error: 'Alert not found.' }, { status: 404 });
  } catch { return NextResponse.json({ error: 'Invalid request.' }, { status: 400 }); }
}
