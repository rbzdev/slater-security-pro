import { useState, useRef, useEffect } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap,
  ZoomControl,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Maximize, Minimize } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useFullscreen } from "@/lib/hooks/use-fullscreen";

// Fix for Leaflet default icon issue in Next.js
const DefaultIcon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

L.Marker.prototype.options.icon = DefaultIcon;

interface DroneMapProps {
  position?: {
    latitude: number;
    longitude: number;
  };
  droneName?: string;
}

// Default center for RDC (Democratic Republic of the Congo)
const RDC_CENTER: L.LatLngExpression = [-4.0383, 21.7587];

// Component to handle map center and zoom updates
function ChangeView({
  center,
  zoom,
  isFullscreen,
}: {
  center: L.LatLngExpression;
  zoom: number;
  isFullscreen: boolean;
}) {
  const map = useMap();

  useEffect(() => {
    map.setView(center, zoom);
  }, [center, zoom, map]);

  // Handle map resizing when entering/exiting fullscreen
  useEffect(() => {
    const timer = setTimeout(() => {
      map.invalidateSize({ animate: true });
    }, 300); // Wait for CSS transitions
    return () => clearTimeout(timer);
  }, [map, isFullscreen]);

  return null;
}

// Custom Fullscreen Control
function FullscreenControl({
  isFullscreen,
  toggleFullscreen,
}: {
  isFullscreen: boolean;
  toggleFullscreen: () => void;
}) {
  return (
    <div className="leaflet-top leaflet-right mt-2! mr-2!">
      <div className="leaflet-control leaflet-bar border-none! shadow-none!">
        <Button
          variant="secondary"
          size="icon"
          onClick={(e) => {
            e.preventDefault();
            toggleFullscreen();
          }}
          className="h-10 w-10 bg-background border-2 border-primary/20 hover:bg-accent hover:border-primary text-foreground rounded-lg shadow-lg transition-all duration-200"
          title={isFullscreen ? "Quitter le plein écran" : "Plein écran"}
        >
          {isFullscreen ? (
            <Minimize className="h-5 w-5" />
          ) : (
            <Maximize className="h-5 w-5" />
          )}
        </Button>
      </div>
    </div>
  );
}

export default function DroneMap({ position, droneName }: DroneMapProps) {
  const { isFullscreen, toggleFullscreen, containerRef } = useFullscreen();

  const center: L.LatLngExpression = position
    ? [position.latitude, position.longitude]
    : RDC_CENTER;

  const zoom = position ? 13 : 5;

  return (
    <div
      ref={containerRef}
      className={`relative w-full rounded-xs overflow-hidden border border-accent transition-all duration-300 flex items-center justify-center ${
        isFullscreen
          ? "h-screen! w-screen! z-9999 rounded-none bg-background"
          : "h-[400px]"
      }`}
    >
      <style jsx global>{`
        .leaflet-control-zoom {
          border: none !important;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1) !important;
          margin: 12px !important;
        }
        .leaflet-control-zoom-in,
        .leaflet-control-zoom-out {
          background-color: var(--background) !important;
          color: var(--foreground) !important;
          border: 2px solid var(--border) !important;
          width: 40px !important;
          height: 40px !important;
          line-height: 36px !important;
          font-size: 18px !important;
          transition: all 0.2s ease !important;
        }
        .leaflet-control-zoom-in {
          border-radius: 8px 8px 0 0 !important;
          border-bottom: 1px solid var(--border) !important;
        }
        .leaflet-control-zoom-out {
          border-radius: 0 0 8px 8px !important;
          border-top: 1px solid var(--border) !important;
        }
        .leaflet-control-zoom-in:hover,
        .leaflet-control-zoom-out:hover {
          background-color: var(--accent) !important;
          color: var(--primary) !important;
          border-color: var(--primary) !important;
        }
        .leaflet-container {
          background: var(--bg-secondary) !important;
          height: 100% !important;
          width: 100% !important;
        }
        .leaflet-bar a {
          background-color: var(--background) !important;
          color: var(--foreground) !important;
        }
        .leaflet-popup-content-wrapper,
        .leaflet-popup-tip {
          background: var(--background) !important;
          color: var(--foreground) !important;
          border: 1px solid var(--border) !important;
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15) !important;
        }
      `}</style>
      <MapContainer
        center={center}
        zoom={zoom}
        scrollWheelZoom={true}
        className="h-full w-full"
        zoomControl={false} // Disable default zoom control to position it better or style it
      >
        <ZoomControl position="topleft" />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {position && (
          <Marker position={center}>
            <Popup>
              <div className="font-semibold">{droneName || "Drone"}</div>
              <div className="text-xs">
                Lat: {position.latitude.toFixed(6)}
                <br />
                Lng: {position.longitude.toFixed(6)}
              </div>
            </Popup>
          </Marker>
        )}
        <ChangeView center={center} zoom={zoom} isFullscreen={isFullscreen} />
        <FullscreenControl
          isFullscreen={isFullscreen}
          toggleFullscreen={toggleFullscreen}
        />
      </MapContainer>
    </div>
  );
}

// lat: -11.665748
// lng: 27.485246
