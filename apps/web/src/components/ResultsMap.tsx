"use client";
import "leaflet/dist/leaflet.css";
import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { divIcon, latLngBounds, type LatLngBounds } from "leaflet";
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents } from "react-leaflet";
import { clusterPoints } from "@pbs/domain";
import type { PublicListing } from "@pbs/api-client";
import { headlinePrice } from "@/lib/format";

type Point = { lat: number; lng: number; l: PublicListing };
const CLUSTER_PX = 60;
const MAX_ZOOM = 15; // pins are rounded to about 1 km, so closer zoom would suggest false precision

function Pins({ pts, onMoved }: { pts: Point[]; onMoved: (b: LatLngBounds) => void }) {
  const map = useMap();
  const [zoom, setZoom] = useState(map.getZoom());
  // Only movements the person makes offer a new search, not the initial fit or a resize.
  const moved = () => onMoved(map.getBounds());
  useMapEvents({ zoomend: () => { setZoom(map.getZoom()); moved(); }, dragend: moved });
  const clusters = useMemo(() => clusterPoints(pts, Math.max(0.0001, (360 / (256 * 2 ** zoom)) * CLUSTER_PX)), [pts, zoom]);
  return clusters.map((c) => {
    const n = c.items.length, size = n > 1 ? 38 : 24;
    const samePlace = c.items.every((p) => p.lat === c.items[0]!.lat && p.lng === c.items[0]!.lng);
    const label = n > 1 ? `${n} properties` : `${headlinePrice(c.items[0]!.l)}, ${c.items[0]!.l.title}`;
    const zoomIn = n > 1 && !samePlace && zoom < MAX_ZOOM;
    return (
      <Marker key={`${zoom}:${c.items.map((p) => p.l.id).join()}`} position={[c.lat, c.lng]} title={label} alt={label}
        icon={divIcon({ className: "", iconSize: [size, size], html: `<span class="pin${n > 1 ? "" : " pin-one"}">${n > 1 ? n : ""}</span>` })}
        eventHandlers={zoomIn ? { click: () => map.fitBounds(latLngBounds(c.items.map((p) => [p.lat, p.lng])), { padding: [50, 50], maxZoom: MAX_ZOOM }) } : {}}>
        {!zoomIn && <Popup><ul className="map-popup">{c.items.map(({ l }) => <li key={l.id}><strong>{headlinePrice(l)}</strong><br /><a href={l.path}>{l.title}</a></li>)}</ul><small>Approximate area</small></Popup>}
      </Marker>
    );
  });
}

/** Shows approximate locations only (rounded ~1 km), never exact addresses. */
export default function ResultsMap({ items, bbox, near }: { items: PublicListing[]; bbox?: string; near?: string }) {
  const router = useRouter(), sp = useSearchParams();
  const [area, setArea] = useState<LatLngBounds | null>(null);
  const pts = useMemo<Point[]>(() => items.filter((l) => l.approxLat !== null && l.approxLng !== null).map((l) => ({ lat: l.approxLat!, lng: l.approxLng!, l })), [items]);
  const box = bbox?.split(",").map(Number), centre = near?.split(",").map(Number);
  const bounds = box?.length === 4 ? latLngBounds([box[1]!, box[0]!], [box[3]!, box[2]!]) : pts.length ? latLngBounds(pts.map((p) => [p.lat, p.lng])) : null;
  const view = bounds ? { bounds, boundsOptions: { padding: box ? [0, 0] as [number, number] : [40, 40] as [number, number], maxZoom: 14 } } : { center: (centre?.length === 2 ? centre : [13.0827, 80.2707]) as [number, number], zoom: 11 };

  function searchArea() {
    if (!area) return;
    const p = new URLSearchParams(sp.toString());
    for (const k of ["near", "radiusKm", "page"]) p.delete(k);
    p.set("bbox", [area.getWest(), area.getSouth(), area.getEast(), area.getNorth()].map((n) => n.toFixed(4)).join(","));
    setArea(null);
    router.push(`/search?${p}`, { scroll: false });
  }
  return (
    <div className="map-wrap">
      {area && <button type="button" className="btn btn-navy btn-sm map-search" onClick={searchArea}>Search this area</button>}
      <div className="map" role="region" aria-label="Map of approximate listing locations">
        <MapContainer key={`${bbox ?? ""}|${near ?? ""}`} {...view} maxZoom={MAX_ZOOM} style={{ height: "100%", width: "100%" }} scrollWheelZoom={false}>
          <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" />
          <Pins pts={pts} onMoved={setArea} />
        </MapContainer>
      </div>
    </div>
  );
}
