"use client";

import { useState, useEffect } from "react";

import { getClientSession } from "@/lib/actions/user";
import { toast } from "sonner";
import { useMissionsStore } from "@/lib/Stores/missions-store";
import { useDronesStore } from "@/lib/Stores/drones-store";
import { useAgentsStore } from "@/lib/Stores/agents-store";
import { useZonesStore } from "@/lib/Stores/zones-store";
import axios from "axios";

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
import { Spinner } from "@/components/ui/loader";

export default function AddMission() {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const { drones } = useDronesStore();
  const { agents } = useAgentsStore();
  const { zones, setZones } = useZonesStore();

  const [formData, setFormData] = useState({
    name: "Patrouille Zone A",
    scheduled_at: "",
    drone_id: "",
    pilot_id: "",
    operator_id: "",
    zone_id: "",
    goal: "",
  });

  const API_URL = process.env.NEXT_PUBLIC_API_URL;

  useEffect(() => {
    const fetchZones = async () => {
      if (zones.length > 0) return;
      try {
        const session = await getClientSession();
        const res = await axios.get(`${API_URL}/zones/`, {
          headers: { Authorization: `Bearer ${session?.token}` },
        });
        setZones(res.data);
      } catch (error) {
        console.error("Failed to fetch zones", error);
      }
    };
    if (open) fetchZones();
  }, [open, zones.length, setZones, API_URL]);

  const handleSubmit = async () => {
    if (
      !formData.name ||
      // !formData.scheduled_at ||
      !formData.drone_id ||
      !formData.pilot_id
    ) {
      toast.info("Veuillez remplir tous les champs obligatoires");
      return;
    }

    setLoading(true);
    const session = await getClientSession();

    try {
      const payload = {
        ...formData,
        drone_id: parseInt(formData.drone_id),
        pilot_id: parseInt(formData.pilot_id),
        operator_id: parseInt(formData.operator_id) || 0,
        zone_id: parseInt(formData.zone_id) || 0,
      };

      // console.log("payload creation de mission : ", payload);

      const response = await fetch(`${API_URL}/missions/management/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session?.token}`,
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        const newMission = await response.json();
        useMissionsStore.getState().addMission(newMission);
        toast.success("Mission créée avec succès");
        setOpen(false);
        setFormData({
          name: "",
          scheduled_at: "",
          drone_id: "",
          pilot_id: "",
          operator_id: "",
          zone_id: "",
          goal: "",
        });
      } else {
        toast.error("Échec de la création de la mission");
      }
    } catch (error) {
      console.error(error);
      toast.error("Une erreur est survenue");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-primary hover:bg-primary/90 text-white">
          <Icon icon="lucide:plus" className="mr-2 h-4 w-4" />
          Nouvelle Mission
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Créer une nouvelle mission</DialogTitle>
          <DialogDescription>
            Planifiez une nouvelle mission de surveillance.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="name">Nom de la mission</Label>
            <Input
              id="name"
              placeholder="Ex: Patrouille Zone A"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="date">Date et Heure prévue</Label>
            <Input
              id="date"
              type="datetime-local"
              value={formData.scheduled_at}
              onChange={(e) =>
                setFormData({ ...formData, scheduled_at: e.target.value })
              }
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label>Drone</Label>
              <Select
                onValueChange={(val) =>
                  setFormData({ ...formData, drone_id: val })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Choisir un drone" />
                </SelectTrigger>
                <SelectContent>
                  {drones.map((d) => (
                    <SelectItem key={d.id} value={d.id.toString()}>
                      {d.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label>Pilote</Label>
              <Select
                onValueChange={(val) =>
                  setFormData({ ...formData, pilot_id: val })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Choisir un pilote" />
                </SelectTrigger>
                <SelectContent>
                  {agents
                    .filter((a: any) => a.role_alias === "PILOTE_DRONE")
                    .map((a: any) => (
                      <SelectItem key={a.id} value={a.id.toString()}>
                        {a.first_name} {a.last_name}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="operator">Opérateur</Label>
              <Select
                onValueChange={(val) =>
                  setFormData({ ...formData, operator_id: val })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Choisir un opérateur" />
                </SelectTrigger>
                <SelectContent>
                  {agents
                    .filter(
                      (a: any) => a.role_alias === "OPERATEUR_SURVEILLANCE",
                    )
                    .map((a: any) => (
                      <SelectItem key={a.id} value={a.id.toString()}>
                        {a.first_name} {a.last_name}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="zone">Zone</Label>
              <Select
                onValueChange={(val) =>
                  setFormData({ ...formData, zone_id: val })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Choisir une zone" />
                </SelectTrigger>
                <SelectContent>
                  {zones.map((z) => (
                    <SelectItem key={z.id} value={z.id.toString()}>
                      {z.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="goal">Objectif</Label>
            <Input
              id="goal"
              placeholder="Objectif de la mission..."
              value={formData.goal}
              onChange={(e) =>
                setFormData({ ...formData, goal: e.target.value })
              }
            />
          </div>
        </div>
        <DialogFooter>
          <Button onClick={handleSubmit} disabled={loading} className="w-full">
            {loading ? <Spinner /> : "Créer la mission"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
