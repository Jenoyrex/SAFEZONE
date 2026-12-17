import { NextRequest, NextResponse } from 'next/server';
import { repo } from '@/lib/repository';
import { CATEGORIES, SEVERITIES, type Category, type ReportCoordinates, type ReportMediaReference, type Severity } from '@/lib/types';
export const dynamic = 'force-dynamic';
export async function GET(req: NextRequest) {
  const uid = req.nextUrl.searchParams.get('userId');
  const all = await repo.listReports();
  return NextResponse.json(uid ? all.filter((r) => r.userId === uid) : all);
}
export async function POST(req: NextRequest) {
  try {
    const b = await req.json();
    const s = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
    if (s(b.title).length < 5 || s(b.description).length < 10 || !s(b.location) || !s(b.area) || !s(b.userId)) return NextResponse.json({ error: 'Missing or invalid fields.' }, { status: 400 });
    if (!CATEGORIES.includes(b.category) || !SEVERITIES.includes(b.severity)) return NextResponse.json({ error: 'Invalid category or severity.' }, { status: 400 });
    const image = typeof b.image === 'string' && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(b.image) && b.image.length < 1_500_000 ? b.image : undefined;
    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
    const imageMimeType = image ? s(b.imageMimeType) || image.slice(5, image.indexOf(';')) : undefined;
    const imageSizeBytes = image && Number.isFinite(b.imageSizeBytes) && b.imageSizeBytes >= 0 && b.imageSizeBytes <= 1024 * 1024 ? b.imageSizeBytes as number : undefined;
    const encodedMimeType = image?.slice(5, image.indexOf(';'));
    if (image && (!validTypes.includes(imageMimeType ?? '') || imageMimeType !== encodedMimeType || (b.imageMimeType && !validTypes.includes(b.imageMimeType)))) return NextResponse.json({ error: 'Invalid image type.' }, { status: 400 });
    if (image && b.imageSizeBytes !== undefined && imageSizeBytes === undefined) return NextResponse.json({ error: 'Invalid image size.' }, { status: 400 });

    let locationCoordinates: ReportCoordinates | undefined;
    if (b.locationCoordinates !== undefined) {
      const value = b.locationCoordinates;
      const validAccuracy = value && (value.accuracyMeters === null || (Number.isFinite(value.accuracyMeters) && value.accuracyMeters >= 0));
      if (!value || !Number.isFinite(value.latitude) || value.latitude < -90 || value.latitude > 90 || !Number.isFinite(value.longitude) || value.longitude < -180 || value.longitude > 180 || !validAccuracy || !['gps', 'map'].includes(value.source) || typeof value.capturedAt !== 'string' || !Number.isFinite(Date.parse(value.capturedAt))) {
        return NextResponse.json({ error: 'Invalid location coordinates.' }, { status: 400 });
      }
      locationCoordinates = { latitude: value.latitude, longitude: value.longitude, accuracyMeters: value.accuracyMeters, capturedAt: value.capturedAt, source: value.source };
    }

    let media: ReportMediaReference | undefined;
    if (b.media !== undefined) {
      const value = b.media;
      const urlIsSafe = typeof value?.url === 'string' && (value.url.startsWith('https://') || (value.url.startsWith('/') && !value.url.startsWith('//')));
      if (!urlIsSafe || !validTypes.includes(value.mimeType) || !Number.isSafeInteger(value.sizeBytes) || value.sizeBytes < 1 || value.sizeBytes > 25 * 1024 * 1024 || typeof value.storageId !== 'string' || !value.storageId.trim()) {
        return NextResponse.json({ error: 'Invalid stored media reference.' }, { status: 400 });
      }
      media = { url: value.url, mimeType: value.mimeType, sizeBytes: value.sizeBytes, storageId: value.storageId };
    }

    const r = await repo.createReport({
      title: s(b.title), description: s(b.description), location: s(b.location), area: s(b.area),
      category: b.category as Category, severity: b.severity as Severity,
      image, imageMimeType: image ? imageMimeType : undefined, imageSizeBytes,
      locationCoordinates, media,
    }, s(b.userId));
    return NextResponse.json(r, { status: 201 });
  } catch { return NextResponse.json({ error: 'Invalid request.' }, { status: 400 }); }
}
