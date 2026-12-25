import { approximateCoord } from "./slug";

/**
 * Public location search works on the same 0.01 degree grid that approximateCoord() shows on the map.
 * Filtering on exact coordinates would let anyone narrow a box until it reveals a private address.
 */
const HALF = 0.005;
const KM_PER_DEG = 111.32;
const RAD = Math.PI / 180;
const fix = (n: number) => Number(n.toFixed(6));

export const RADIUS_KM = [2, 5, 10, 25] as const;
export interface LatLng { lat: number; lng: number }
/** Half-open range of exact values: gte <= value < lt. */
export interface CoordRange { gte: number; lt: number }

/** Exact values whose rounded grid point falls inside [min, max], or null when no grid point does. */
export function gridRange(min: number, max: number): CoordRange | null {
  const first = Math.ceil(fix(min * 100)), last = Math.floor(fix(max * 100));
  return first > last ? null : { gte: fix(first / 100 - HALF), lt: fix(last / 100 + HALF) };
}

/** One latitude row of the grid per entry, with the longitudes whose grid points lie within the radius. */
export function radiusRows(center: LatLng, radiusKm: number): { lat: CoordRange; lng: CoordRange }[] {
  const c = { lat: approximateCoord(center.lat), lng: approximateCoord(center.lng) };
  const rows: { lat: CoordRange; lng: CoordRange }[] = [];
  const steps = Math.floor((radiusKm / KM_PER_DEG) * 100);
  for (let i = -steps; i <= steps; i++) {
    const lat = fix(c.lat + i / 100);
    const dy = (i / 100) * KM_PER_DEG;
    const dx = Math.sqrt(Math.max(0, radiusKm ** 2 - dy ** 2)) / (KM_PER_DEG * Math.cos(lat * RAD));
    const lng = gridRange(c.lng - dx, c.lng + dx);
    if (lng) rows.push({ lat: { gte: fix(lat - HALF), lt: fix(lat + HALF) }, lng });
  }
  return rows;
}

export interface Cluster<T> extends LatLng { items: T[] }
/** Groups map points into square cells of the given size in degrees. */
export function clusterPoints<T extends LatLng>(points: T[], cellDeg: number): Cluster<T>[] {
  const cells = new Map<string, T[]>();
  for (const p of points) {
    const key = `${Math.floor(fix(p.lat / cellDeg))}:${Math.floor(fix(p.lng / cellDeg))}`;
    const cell = cells.get(key);
    if (cell) cell.push(p); else cells.set(key, [p]);
  }
  return [...cells.values()].map((items) => ({
    items, lat: items.reduce((s, p) => s + p.lat, 0) / items.length, lng: items.reduce((s, p) => s + p.lng, 0) / items.length,
  }));
}
