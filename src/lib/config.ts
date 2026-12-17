import type { SensorType } from './types';
// DEMO thresholds (not official guidance). Edit here only. lowIsBad: lower value = worse (streetlight lux).
export const THRESHOLDS: Record<SensorType, { label: string; unit: string; warn: number; crit: number; lowIsBad?: boolean }> = {
  light: { label: 'Streetlight', unit: 'lux', warn: 30, crit: 10, lowIsBad: true },
  crowd: { label: 'Crowd density', unit: '%', warn: 75, crit: 90 },
  noise: { label: 'Noise', unit: 'dB', warn: 75, crit: 85 },
  aqi: { label: 'Air quality', unit: 'AQI', warn: 100, crit: 150 },
};
export const ALERT_COOLDOWN_MS = 120_000; // no new alert for same location+sensor for 2 min after resolve
export function evaluate(type: SensorType, v: number): 'Warning' | 'Critical' | null {
  const t = THRESHOLDS[type];
  if (t.lowIsBad) return v < t.crit ? 'Critical' : v < t.warn ? 'Warning' : null;
  return v > t.crit ? 'Critical' : v > t.warn ? 'Warning' : null;
}
