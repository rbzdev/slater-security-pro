"use client";

import { useEffect, useRef, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Polygon,
  useMapEvents,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Coordinate } from "@/lib/Stores/zones-store";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Icon } from "@iconify/react";
import { cn } from "@/lib/utils";
import { useFullscreen } from "@/lib/hooks/use-fullscreen";

// Fix for default marker icons in Leaflet with Next.js
const DefaultIcon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

// Green marker for user location
const UserLocationIcon = L.icon({
  iconUrl:
    "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

L.Marker.prototype.options.icon = DefaultIcon;

interface PolygonSelectorProps {
  points: Coordinate[];
  onAddPoint: (lat: number, lng: number) => void;
  userLocation: Coordinate | null;
  onUserLocationFound: (location: Coordinate) => void;
}

function PolygonSelector({
  points = [],
  onAddPoint,
  userLocation,
  onUserLocationFound,
}: PolygonSelectorProps) {
  const map = useMap();

  useEffect(() => {
    if (onUserLocationFound) {
      map.locate().on("locationfound", function (e) {
        const location = { lat: e.latlng.lat, lng: e.latlng.lng };
        onUserLocationFound(location);
        map.flyTo(e.latlng, 13);
      });
    }
  }, [map, onUserLocationFound]);

  useMapEvents({
    click(e) {
      if (onAddPoint) {
        onAddPoint(e.latlng.lat, e.latlng.lng);
      }
    },
  });

  return (
    <>
      {/* User location marker */}
      {userLocation && (
        <Marker
          position={[userLocation.lat, userLocation.lng]}
          icon={UserLocationIcon}
        />
      )}

      {/* Zone points markers */}
      {(points ?? []).map((point, index) => (
        <Marker
          key={index}
          position={[point.lat, point.lng]}
          icon={DefaultIcon}
        />
      ))}

      {/* Polygon */}
      {(points ?? []).length >= 3 && (
        <Polygon
          positions={(points ?? []).map((p) => [p.lat, p.lng])}
          pathOptions={{
            color: "#3b82f6",
            fillColor: "#3b82f6",
            fillOpacity: 0.2,
            weight: 2,
          }}
        />
      )}
    </>
  );
}

interface ZoneMapProps {
  open: boolean;
  onClose: () => void;
  onZoneSelect: (coordinates: Coordinate[]) => void;
  initialCoordinates?: Coordinate[];
}

export default function ZoneMap({
  open,
  onClose,
  onZoneSelect,
  initialCoordinates = [],
}: ZoneMapProps) {
  const defaultCenter: [number, number] = [-4.325, 15.309]; // Default to Kinshasa
  const { isFullscreen, toggleFullscreen, containerRef } = useFullscreen();
  const [points, setPoints] = useState<Coordinate[]>(initialCoordinates);
  const [userLocation, setUserLocation] = useState<Coordinate | null>(null);

  // Reset points when dialog opens with new initial coordinates
  useEffect(() => {
    if (open) {
      setPoints(initialCoordinates);
    }
  }, [open, initialCoordinates]);

  const handleAddPoint = (lat: number, lng: number) => {
    setPoints([...points, { lat, lng }]);
  };

  const handleUndo = () => {
    if (points.length > 0) {
      setPoints(points.slice(0, -1));
    }
  };

  const handleReset = () => {
    setPoints([]);
  };

  const handleValidate = () => {
    if (points.length >= 3) {
      onZoneSelect(points);
      onClose();
    }
  };

  // Close on Escape key (only when not in fullscreen)
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !document.fullscreenElement) {
        onClose();
      }
    };

    if (open) {
      document.addEventListener("keydown", handleEscape);
      return () => document.removeEventListener("keydown", handleEscape);
    }
  }, [open, onClose]);

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent
        ref={containerRef}
        className={cn(
          "sm:max-w-[90vw] max-h-[90vh] p-0 overflow-hidden",
          isFullscreen &&
            "inset-0! translate-x-0! translate-y-0! max-w-none! max-h-none! w-screen! h-screen! rounded-none!",
        )}
        showCloseButton={false}
        onInteractOutside={(e) => e.preventDefault()}
        onEscapeKeyDown={(e) => e.preventDefault()}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <DialogHeader className="p-4 border-b flex flex-row items-center justify-between">
            <div>
              <DialogTitle>Définir la zone</DialogTitle>
              <DialogDescription>
                Cliquez sur la carte pour ajouter des points ({points.length}{" "}
                point
                {points.length !== 1 ? "s" : ""})
                {points.length < 3 ? " - minimum 3 requis" : ""}
              </DialogDescription>
            </div>
            <div className="flex gap-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={toggleFullscreen}
                className="cursor-pointer hover:scale-110 transition-transform"
                title={isFullscreen ? "Quitter le plein écran" : "Plein écran"}
              >
                <Icon
                  icon={isFullscreen ? "mdi:fullscreen-exit" : "mdi:fullscreen"}
                  className="h-5 w-5"
                />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={onClose}
                className="cursor-pointer hover:scale-110 transition-transform"
                title="Fermer"
              >
                <Icon icon="mdi:close" className="h-5 w-5" />
              </Button>
            </div>
          </DialogHeader>

          {/* Map */}
          <div
            className={cn(
              "flex-1",
              isFullscreen ? "h-[calc(100vh-140px)]" : "min-h-[60vh]! ",
            )}
          >
            <MapContainer
              center={defaultCenter}
              zoom={13}
              scrollWheelZoom={true}
              style={{ height: "100%", width: "100%" }}
              zoomControl={true}
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <PolygonSelector
                points={points}
                onAddPoint={handleAddPoint}
                userLocation={userLocation}
                onUserLocationFound={setUserLocation}
              />
            </MapContainer>
          </div>

          {/* Footer */}
          <DialogFooter
            className={`p-4 border-t flex-row items-center justify-between gap-2 ${isFullscreen ? "w-fit bg-transparent! " : ""}`}
          >
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={handleUndo}
                disabled={points.length === 0}
              >
                <Icon icon="mdi:undo" className="mr-2 h-4 w-4" />
                Annuler dernier point
              </Button>
              <Button
                variant="outline"
                onClick={handleReset}
                disabled={points.length === 0}
              >
                <Icon icon="mdi:refresh" className="mr-2 h-4 w-4" />
                Recommencer
              </Button>
            </div>
            <Button
              onClick={handleValidate}
              disabled={points.length < 3}
              className="bg-primary hover:bg-primary/90"
            >
              <Icon icon="mdi:check" className="mr-2 h-4 w-4" />
              Valider la zone ({points.length} points)
            </Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
}
