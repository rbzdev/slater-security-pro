"use client";

import { Zone, Coordinate } from "@/lib/Stores/zones-store";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Icon } from "@iconify/react";
import dynamic from "next/dynamic";

// Dynamically import the map component to avoid SSR issues
const ZonePreviewMap = dynamic(() => import("./zone-preview-map"), {
  ssr: false,
  loading: () => (
    <div className="h-48 bg-accent rounded-lg flex items-center justify-center">
      <Icon icon="mdi:loading" className="animate-spin text-2xl" />
    </div>
  ),
});

interface ZoneDetailsProps {
  zone: Zone | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ZoneDetails({ zone, open, onOpenChange }: ZoneDetailsProps) {
  if (!zone) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Icon
              icon="lets-icons:map-light"
              className="text-primary text-2xl"
            />
            Détails de la zone : {zone.name}
          </DialogTitle>
          <DialogDescription>
            Informations détaillées sur la zone de surveillance.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          {/* Map Preview */}
          {zone.coordinates && zone.coordinates.length >= 3 && (
            <div className="border rounded-lg overflow-hidden">
              <ZonePreviewMap
                coordinates={zone.coordinates}
                center={zone.center}
                color={zone.color}
              />
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase">
                ID
              </p>
              <p className="text-sm">{zone.id}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase">
                Couleur
              </p>
              <div className="flex items-center gap-2">
                <span
                  className="w-4 h-4 rounded-full border"
                  style={{ backgroundColor: zone.color }}
                />
                <p className="text-sm">{zone.color}</p>
              </div>
            </div>
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase">
                Type
              </p>
              <p className="text-sm capitalize">{zone.zone_type}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase">
                Sévérité d'alerte
              </p>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                  zone.alert_severity === "critical"
                    ? "bg-red-100 text-red-700 border-red-200"
                    : zone.alert_severity === "high"
                      ? "bg-orange-100 text-orange-700 border-orange-200"
                      : zone.alert_severity === "medium"
                        ? "bg-yellow-100 text-yellow-700 border-yellow-200"
                        : "bg-green-100 text-green-700 border-green-200"
                }`}
              >
                {zone.alert_severity === "critical"
                  ? "CRITIQUE"
                  : zone.alert_severity === "high"
                    ? "ÉLEVÉE"
                    : zone.alert_severity === "medium"
                      ? "MOYENNE"
                      : "FAIBLE"}
              </span>
            </div>
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase">
                Altitude Min
              </p>
              <p className="text-sm">{zone.min_altitude} m</p>
            </div>
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase">
                Altitude Max
              </p>
              <p className="text-sm">{zone.max_altitude} m</p>
            </div>
          </div>
          <div className="border-t pt-4">
            <p className="text-xs font-medium text-muted-foreground uppercase mb-1">
              Description
            </p>
            <p className="text-sm">
              {zone.description || "Aucune description fournie."}
            </p>
          </div>
          {zone.center && (
            <div className="border-t pt-4">
              <p className="text-xs font-medium text-muted-foreground uppercase mb-1">
                Centre de la zone
              </p>
              <p className="text-sm">
                Lat: {zone.center.lat.toFixed(6)}, Lng:{" "}
                {zone.center.lng.toFixed(6)}
              </p>
            </div>
          )}

          {/* {zone.coordinates && zone.coordinates.length > 0 && (
            <div className="border-t pt-4">
              <p className="text-xs font-medium text-muted-foreground uppercase mb-1">
                Coordonnées ({zone.coordinates.length} points)
              </p>
              <div className="text-xs bg-accent p-2 rounded overflow-auto max-h-40 space-y-1">
                {zone.coordinates.map((coord, index) => (
                  <div key={index} className="flex gap-2">
                    <span className="text-muted-foreground">
                      Point {index + 1}:
                    </span>
                    <span>
                      Lat: {coord.lat.toFixed(6)}, Lng: {coord.lng.toFixed(6)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )} */}
        </div>
      </DialogContent>
    </Dialog>
  );
}
