'use client';
import 'leaflet/dist/leaflet.css';
import { useEffect } from 'react';
import { CircleMarker, MapContainer, Marker, Popup, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import type { LeafletEvent, Marker as LeafletMarker } from 'leaflet';
function Fly({ to }: { to: [number, number] | null }) { const m = useMap(); useEffect(() => { if (to) m.flyTo(to, 16); }, [to, m]); return null; }
function PickOnMap({ onPick }: { onPick: (position: [number, number]) => void }) {
  useMapEvents({ click: (event) => onPick([event.latlng.lat, event.latlng.lng]) });
  return null;
}
function AdjustableMarker({ position, onPick }: { position: [number, number]; onPick: (position: [number, number]) => void }) {
  const moved = (event: LeafletEvent) => {
    const point = (event.target as LeafletMarker).getLatLng();
    onPick([point.lat, point.lng]);
  };
  return <Marker position={position} draggable eventHandlers={{ dragend: moved }}><Popup>Report location · drag to adjust</Popup></Marker>;
}
export interface MapPoint { id: string; lat: number; lng: number; title: string; severity: 'Low' | 'Medium' | 'High'; detail: string }
// Severity is encoded by colour AND size (and stated in the popup text).
const STYLE = { High: { c: '#b91c1c', r: 13 }, Medium: { c: '#d97706', r: 9 }, Low: { c: '#15803d', r: 6 } };
export default function MapView({ points, me, onSelect, focus = null, locationMarker, onLocationChange }: { points: MapPoint[]; me: [number, number] | null; onSelect?: (id: string) => void; focus?: [number, number] | null; locationMarker?: [number, number] | null; onLocationChange?: (position: [number, number]) => void }) {
  return (
    <MapContainer center={locationMarker ?? me ?? [12.3075, 76.6413]} zoom={locationMarker || me ? 16 : 14} scrollWheelZoom className="h-80 w-full rounded border border-stone-300 md:h-[28rem]">
      <TileLayer attribution="&copy; OpenStreetMap contributors" url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" />
      <Fly to={focus} />
      {onLocationChange && <PickOnMap onPick={onLocationChange} />}
      {locationMarker && onLocationChange && <AdjustableMarker position={locationMarker} onPick={onLocationChange} />}
      {points.map((p) => (
        <CircleMarker key={p.id} center={[p.lat, p.lng]} radius={STYLE[p.severity].r} pathOptions={{ color: STYLE[p.severity].c, fillOpacity: 0.7 }} eventHandlers={{ click: () => onSelect?.(p.id) }}>
          <Popup><b>{p.title}</b><br />Severity: {p.severity}<br />{p.detail}</Popup>
        </CircleMarker>))}
      {me && <CircleMarker center={me} radius={7} pathOptions={{ color: '#1d4ed8' }}><Popup>Your location (browser)</Popup></CircleMarker>}
    </MapContainer>
  );
}
