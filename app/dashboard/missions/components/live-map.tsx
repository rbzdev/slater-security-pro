"use client";

import { useEffect, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Polygon,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { getClientSession } from "@/lib/actions/user";
import { Coordinate } from "@/lib/Stores/zones-store";
import { Icon } from "@iconify/react";
import { renderToStaticMarkup } from "react-dom/server";
import { Spinner } from "@/components/ui/loader";

// Drone Icon
const createDroneIcon = () => {
  const iconHTML = renderToStaticMarkup(
    <div className="relative flex items-center justify-center">
      <div className="absolute w-10 h-10 bg-primary/20 rounded-full animate-ping" />
      <div className="relative bg-primary text-white p-2 rounded-full shadow-lg border-2 border-white">
        <Icon icon="material-symbols-light:drone-2-sharp" className="text-xl" />
      </div>
    </div>,
  );

  return L.divIcon({
    html: iconHTML,
    className: "custom-drone-icon",
    iconSize: [40, 40],
    iconAnchor: [20, 20],
  });
};

interface LiveMapProps {
  missionId: number;
  droneId: number | null | undefined;
  zoneId: number;
  className?: string;
}

function droneDetailUrl(apiUrl: string, droneId: number | null | undefined): string | null {
  if (droneId == null || Number.isNaN(Number(droneId))) return null;
  return `${apiUrl}/drones/${droneId}/detail/`;
}

function positionFromDronePayload(droneData: {
  last_position?: { latitude: number; longitude: number };
  last_latitude?: string | number | null;
  last_longitude?: string | number | null;
}): [number, number] | null {
  if (droneData.last_position?.latitude != null && droneData.last_position?.longitude != null) {
    return [Number(droneData.last_position.latitude), Number(droneData.last_position.longitude)];
  }
  const lat = droneData.last_latitude;
  const lng = droneData.last_longitude;
  if (lat != null && lng != null && lat !== "" && lng !== "") {
    return [Number(lat), Number(lng)];
  }
  return null;
}

function MapRefresher({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center);
  }, [center, map]);
  return null;
}

export default function LiveMap({
  missionId,
  droneId,
  zoneId,
  className,
}: LiveMapProps) {
  const [dronePos, setDronePos] = useState<[number, number] | null>(null);
  const [zonePoints, setZonePoints] = useState<[number, number][]>([]);
  const [loading, setLoading] = useState(true);
  const [zoneColor, setZoneColor] = useState("#3b82f6");

  useEffect(() => {
    const fetchData = async () => {
      const session = await getClientSession();
      const API_URL = process.env.NEXT_PUBLIC_API_URL;

      // 1. Fetch Zone Data
      try {
        const zoneRes = await fetch(`${API_URL}/zones/${zoneId}/`, {
          headers: { Authorization: `Bearer ${session?.token}` },
        });
        if (zoneRes.ok) {
          const zoneData = await zoneRes.json();
          if (zoneData.coordinates) {
            setZonePoints(
              zoneData.coordinates.map((c: Coordinate) => [c.lat, c.lng]),
            );
          }
          if (zoneData.color) {
            setZoneColor(zoneData.color);
          }
        }
      } catch (err) {
        console.error("Error fetching zone for LiveMap:", err);
      }

      // 2. Initial Drone Position (API: GET /drones/{pk}/detail/)
      const droneUrl = droneDetailUrl(API_URL, droneId);
      try {
        if (droneUrl) {
          const droneRes = await fetch(droneUrl, {
            headers: { Authorization: `Bearer ${session?.token}` },
          });
          if (droneRes.ok) {
            const droneData = await droneRes.json();
            const pos = positionFromDronePayload(droneData);
            if (pos) setDronePos(pos);
          }
        }
      } catch (err) {
        console.error("Error fetching drone position:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();

    // 3. Polling for Drone Position
    const interval = setInterval(async () => {
      const pollUrl = droneDetailUrl(process.env.NEXT_PUBLIC_API_URL, droneId);
      if (!pollUrl) return;
      const session = await getClientSession();
      try {
        const droneRes = await fetch(pollUrl, {
          headers: { Authorization: `Bearer ${session?.token}` },
        });
        if (droneRes.ok) {
          const droneData = await droneRes.json();
          const pos = positionFromDronePayload(droneData);
          if (pos) setDronePos(pos);
        }
      } catch (err) {
        console.error("Error polling drone position:", err);
      }
    }, 5000); // Poll every 5 seconds

    return () => clearInterval(interval);
  }, [droneId, zoneId]);

  const defaultCenter: [number, number] =
    dronePos || (zonePoints.length > 0 ? zonePoints[0] : [-4.325, 15.309]);

  if (loading && !dronePos && zonePoints.length === 0) {
    return (
      <div
        className={`flex items-center justify-center bg-white dark:bg-slate-900/50 rounded-xl border border-white/10 ${className}`}
      >
        <div className="flex flex-col items-center gap-2">
          <Spinner />
          <span className="text-xs text-slate-400">
            Chargement de la carte...
          </span>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden rounded-sm border-4 border-white shadow-2xl ${className}`}
    >
      <MapContainer
        center={defaultCenter}
        zoom={16}
        scrollWheelZoom={true}
        className="w-full h-full"
        zoomControl={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {zonePoints.length > 0 && (
          <Polygon
            positions={zonePoints}
            pathOptions={{
              color: zoneColor,
              fillColor: zoneColor,
              fillOpacity: 0.2,
              weight: 2,
            }}
          />
        )}

        {dronePos && <Marker position={dronePos} icon={createDroneIcon()} />}

        {/* Force map to follow drone if needed, but maybe just on first load or if far away */}
        <MapRefresher center={defaultCenter} />

        {/* Map Controls / Indicators Overlay */}
        {/* <div className="absolute bottom-2 right-2 z-100 flex flex-col gap-1">
          <div className="bg-black/60 backdrop-blur-md px-2 py-1 rounded text-[10px] text-white flex items-center gap-1 border border-white/10">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>LIVE DRONE</span>
          </div>
        </div> */}
      </MapContainer>
    </div>
  );
}
