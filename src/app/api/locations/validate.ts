import type { PublicLocation } from '@/lib/types';
// Shared by POST and PATCH /api/locations.
export function parseLocation(b: Record<string, unknown>, partial: boolean): { error: string } | { value: Partial<Omit<PublicLocation, 'id'>> } {
  const s = (k: string) => (typeof b[k] === 'string' ? (b[k] as string).trim() : undefined);
  const v: Partial<Omit<PublicLocation, 'id'>> = {};
  if (!partial || b.name !== undefined) { if ((s('name') ?? '').length < 3) return { error: 'Name must be at least 3 characters.' }; v.name = s('name'); }
  if (!partial || b.area !== undefined) { if (!s('area')) return { error: 'Area is required.' }; v.area = s('area'); }
  if (!partial || b.type !== undefined) { if (!s('type')) return { error: 'Type is required.' }; v.type = s('type'); }
  if (!partial || b.lat !== undefined) { const n = Number(b.lat ?? 12.3052); if (!(n >= -90 && n <= 90)) return { error: 'Latitude must be between -90 and 90.' }; v.lat = n; }
  if (!partial || b.lng !== undefined) { const n = Number(b.lng ?? 76.6552); if (!(n >= -180 && n <= 180)) return { error: 'Longitude must be between -180 and 180.' }; v.lng = n; }
  return { value: v };
}
