import { describe, it, expect } from "vitest";
import { approximateCoord, clusterPoints, gridRange, radiusRows } from "../src";

const inside = (r: { gte: number; lt: number } | null, v: number) => !!r && v >= r.gte && v < r.lt;

describe("public location grid", () => {
  it("gives the same answer for every exact point that shares a rounded location", () => {
    const box = gridRange(12.9971, 13.0049);
    for (const exact of [12.9951, 13.0, 13.0034567, 13.0049]) {
      expect(approximateCoord(exact)).toBe(13);
      expect(inside(box, exact)).toBe(true);
    }
    expect(inside(box, 13.0051)).toBe(false);
  });
  it("matches nothing when a box is too small to contain a grid point", () => {
    expect(gridRange(13.0031, 13.0039)).toBeNull();
  });
  it("covers points inside the radius and not those outside", () => {
    const hit = (lat: number, lng: number, km: number) => radiusRows({ lat: 13, lng: 80.26 }, km).some((r) => inside(r.lat, lat) && inside(r.lng, lng));
    expect(hit(13, 80.26, 2)).toBe(true);
    expect(hit(12.98, 80.22, 2)).toBe(false); // about 4.9 km away
    expect(hit(12.98, 80.22, 5)).toBe(true);
    expect(hit(13.09, 80.35, 10)).toBe(false); // inside the square, outside the circle
  });
  it("clusters nearby points and keeps every item", () => {
    const pts = [{ lat: 13, lng: 80.2 }, { lat: 13.01, lng: 80.21 }, { lat: 13.5, lng: 80.2 }];
    const c = clusterPoints(pts, 0.1);
    expect(c).toHaveLength(2);
    expect(c.flatMap((x) => x.items)).toHaveLength(3);
    expect(clusterPoints(pts, 0.01)).toHaveLength(3);
  });
});
