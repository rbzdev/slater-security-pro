"use client";

import { useState, useEffect } from "react";
import { Zone, useZonesStore } from "@/lib/Stores/zones-store";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Spinner } from "@/components/ui/loader";
import { toast } from "sonner";
import { getClientSession } from "@/lib/actions/user";

interface ZoneEditProps {
  zone: Zone | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ZoneEdit({ zone, open, onOpenChange }: ZoneEditProps) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<Partial<Zone>>({});

  useEffect(() => {
    if (zone) {
      setFormData({
        name: zone.name,
        zone_type: zone.zone_type,
        description: zone.description,
        alert_severity: zone.alert_severity,
        color: zone.color,
        max_altitude: zone.max_altitude,
        min_altitude: zone.min_altitude,
        coordinates: zone.coordinates,
      });
    }
  }, [zone]);

  const handleSubmit = async () => {
    if (!zone) return;
    setLoading(true);
    const session = await getClientSession();
    const API_URL = process.env.NEXT_PUBLIC_API_URL;

    try {
      const response = await fetch(`${API_URL}/zones/${zone.id}/`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session?.token}`,
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        const updatedZone = await response.json();
        useZonesStore.getState().updateZone(zone.id, updatedZone);
        toast.success("Zone mise à jour avec succès");
        onOpenChange(false);
      } else {
        toast.error("Échec de la mise à jour");
      }
    } catch (error) {
      console.error(error);
      toast.error("Une erreur est survenue");
    } finally {
      setLoading(false);
    }
  };

  if (!zone) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Modifier la zone : {zone.name}</DialogTitle>
          <DialogDescription>
            Modifiez les informations de la zone de surveillance.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="edit-name">Nom</Label>
            <Input
              id="edit-name"
              value={formData.name || ""}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label>Type</Label>
              <Select
                value={formData.zone_type}
                onValueChange={(val) =>
                  setFormData({ ...formData, zone_type: val })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="surveillance">Surveillance</SelectItem>
                  <SelectItem value="restricted">Restreinte</SelectItem>
                  <SelectItem value="safe">Sûre</SelectItem>
                  <SelectItem value="buffer">Zone tampon</SelectItem>
                  <SelectItem value="patrol">Patrouille</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label>Sévérité d'alerte</Label>
              <Select
                value={formData.alert_severity}
                onValueChange={(val: any) =>
                  setFormData({ ...formData, alert_severity: val })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Faible</SelectItem>
                  <SelectItem value="medium">Moyenne</SelectItem>
                  <SelectItem value="high">Élevée</SelectItem>
                  <SelectItem value="critical">Critique</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="edit-min-altitude">Altitude Min (m)</Label>
              <Input
                id="edit-min-altitude"
                type="number"
                value={formData.min_altitude ?? ""}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    min_altitude: Number(e.target.value),
                  })
                }
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-max-altitude">Altitude Max (m)</Label>
              <Input
                id="edit-max-altitude"
                type="number"
                value={formData.max_altitude ?? ""}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    max_altitude: Number(e.target.value),
                  })
                }
              />
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="edit-color">Couleur</Label>
            <div className="flex gap-2">
              <Input
                id="edit-color"
                type="color"
                className="w-12 h-10 p-1 cursor-pointer"
                value={formData.color || "#FF0000"}
                onChange={(e) =>
                  setFormData({ ...formData, color: e.target.value })
                }
              />
              <Input
                type="text"
                value={formData.color || ""}
                onChange={(e) =>
                  setFormData({ ...formData, color: e.target.value })
                }
              />
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="edit-description">Description</Label>
            <Input
              id="edit-description"
              value={formData.description || ""}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Annuler
          </Button>
          <Button onClick={handleSubmit} disabled={loading}>
            {loading ? <Spinner /> : "Enregistrer"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
