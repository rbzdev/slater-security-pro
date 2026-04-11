"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Icon } from "@iconify/react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getClientSession } from "@/lib/actions/user";
import { toast } from "sonner";
import { useZonesStore, Coordinate } from "@/lib/Stores/zones-store";
import { Spinner } from "@/components/ui/loader";
import dynamic from "next/dynamic";

// Dynamically import ZoneMap to avoid SSR issues
const ZoneMap = dynamic(() => import("./zone-map"), {
  ssr: false,
});

export default function AddZoneDialog() {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showMap, setShowMap] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    zone_type: "surveillance",
    coordinates: [] as Coordinate[],
    alert_severity: "low",
    color: "#FF0000",
    max_altitude: 120,
    min_altitude: 20,
  });

  const API_URL = process.env.NEXT_PUBLIC_API_URL;

  const handleZoneSelect = (coordinates: Coordinate[]) => {
    setFormData({ ...formData, coordinates });
  };

  const handleSubmit = async () => {
    if (!formData.name || !formData.zone_type) {
      toast.info("Veuillez remplir tous les champs obligatoires");
      return;
    }

    if (formData.coordinates.length < 3) {
      toast.info("Veuillez définir une zone avec au moins 3 points");
      return;
    }

    setLoading(true);
    const session = await getClientSession();

    // DEBUG
    // console.log("formData", formData);
    // console.log("session", session);

    try {
      const response = await fetch(`${API_URL}/zones/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session?.token}`,
        },
        body: JSON.stringify(formData),
      });

      const data = await response.body;

      // DEBUG
      console.log("data", data);

      if (response.ok) {
        const newZone = await response.json();
        useZonesStore.getState().addZone(newZone);
        toast.success("Zone créée avec succès");
        setOpen(false);
        setFormData({
          name: "",
          zone_type: "surveillance",
          coordinates: [],
          alert_severity: "low",
          color: "#FF0000",
          max_altitude: 120,
          min_altitude: 20,
        });
      } else {
        toast.error("Échec de la création de la zone");
      }
    } catch (error) {
      console.error(error);
      toast.error("Une erreur est survenue");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button className="bg-primary hover:bg-primary/90 text-white">
            <Icon icon="lucide:plus" className="mr-2 h-4 w-4" />
            Nouvelle Zone
          </Button>
        </DialogTrigger>
        <DialogContent
          className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto z-50 "
          onInteractOutside={(e) => e.preventDefault()}
          onEscapeKeyDown={(e) => e.preventDefault()}
        >
          <DialogHeader>
            <DialogTitle>Créer une nouvelle zone</DialogTitle>
            <DialogDescription>
              Définissez une nouvelle zone de surveillance ou de restriction.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="name">Nom de la zone</Label>
                <Input
                  id="name"
                  placeholder="Ex: Périmètre Nord"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                />
              </div>
              <div className="grid gap-2">
                <Label>Type de zone</Label>
                <Select
                  value={formData.zone_type}
                  onValueChange={(val) =>
                    setFormData({ ...formData, zone_type: val })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Choisir un type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="surveillance">Surveillance</SelectItem>
                    <SelectItem value="restricted">Restreinte</SelectItem>
                    <SelectItem value="safe">Sûre</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label>Sévérité d'alerte</Label>
                <Select
                  value={formData.alert_severity}
                  onValueChange={(val) =>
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
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="color">Couleur</Label>
                <div className="flex gap-2">
                  <Input
                    id="color"
                    type="color"
                    className="w-12 h-10 p-1 cursor-pointer"
                    value={formData.color}
                    onChange={(e) =>
                      setFormData({ ...formData, color: e.target.value })
                    }
                  />
                  <Input
                    type="text"
                    value={formData.color}
                    onChange={(e) =>
                      setFormData({ ...formData, color: e.target.value })
                    }
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="min_altitude">Altitude Min (m)</Label>
                <Input
                  id="min_altitude"
                  type="number"
                  value={formData.min_altitude}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      min_altitude: Number(e.target.value),
                    })
                  }
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="max_altitude">Altitude Max (m)</Label>
                <Input
                  id="max_altitude"
                  type="number"
                  value={formData.max_altitude}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      max_altitude: Number(e.target.value),
                    })
                  }
                />
              </div>
            </div>

            <div className="grid gap-2 border rounded-lg p-4 bg-muted/30">
              <Label className="text-sm font-semibold mb-2">
                Coordonnées de la zone
              </Label>
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowMap(true)}
                className="w-full"
              >
                <Icon icon="mdi:map-marker-radius" className="mr-2 h-4 w-4" />
                {formData.coordinates.length > 0
                  ? `Zone définie (${formData.coordinates.length} points)`
                  : "Choisir la zone sur la carte"}
              </Button>
              {formData.coordinates.length > 0 && (
                <div className="mt-2 p-2 bg-background rounded text-xs">
                  <p className="font-medium mb-1">Points définis :</p>
                  <div className="max-h-20 overflow-y-auto space-y-1">
                    {formData.coordinates.map((coord, index) => (
                      <div key={index} className="text-muted-foreground">
                        Point {index + 1}: {coord.lat.toFixed(6)},{" "}
                        {coord.lng.toFixed(6)}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button
              onClick={handleSubmit}
              disabled={loading}
              className="w-full"
            >
              {loading ? <Spinner /> : "Créer la zone"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ZoneMap
        open={showMap}
        onClose={() => setShowMap(false)}
        onZoneSelect={handleZoneSelect}
        initialCoordinates={formData.coordinates}
      />
    </>
  );
}
