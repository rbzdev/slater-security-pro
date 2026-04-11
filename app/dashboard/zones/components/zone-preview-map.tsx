"use client";

import { MapContainer, TileLayer, Polygon, Marker } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Coordinate } from "@/lib/Stores/zones-store";

// Center marker icon
const CenterIcon = L.icon({
  iconUrl:
    "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

interface ZonePreviewMapProps {
  coordinates: Coordinate[];
  center?: Coordinate;
  color: string;
}

export default function ZonePreviewMap({
  coordinates,
  center,
  color,
}: ZonePreviewMapProps) {
  // Calculate bounds to fit the polygon
  const bounds = L.latLngBounds(
    coordinates.map((coord) => [coord.lat, coord.lng] as [number, number]),
  );

  // Use center from props or calculate from bounds
  const mapCenter: [number, number] = center
    ? [center.lat, center.lng]
    : [bounds.getCenter().lat, bounds.getCenter().lng];

  return (
    <div className="h-48 w-full">
      <MapContainer
        center={mapCenter}
        bounds={bounds}
        boundsOptions={{ padding: [20, 20] }}
        scrollWheelZoom={false}
        dragging={false}
        zoomControl={false}
        doubleClickZoom={false}
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* Zone Polygon */}
        <Polygon
          positions={coordinates.map((p) => [p.lat, p.lng] as [number, number])}
          pathOptions={{
            color: color,
            fillColor: color,
            fillOpacity: 0.3,
            weight: 2,
          }}
        />

        {/* Center marker */}
        {center && (
          <Marker position={[center.lat, center.lng]} icon={CenterIcon} />
        )}
      </MapContainer>
    </div>
  );
}
