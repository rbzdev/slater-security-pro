"use client";

import { useState, useEffect } from "react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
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
import { Mission, useMissionsStore } from "@/lib/Stores/missions-store";
import { useDronesStore } from "@/lib/Stores/drones-store";
import { useAgentsStore } from "@/lib/Stores/agents-store";
import { Spinner } from "@/components/ui/loader";
import { getClientSession } from "@/lib/actions/user";

interface MissionEditProps {
  mission: Mission | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function MissionEdit({ mission, open, onOpenChange }: MissionEditProps) {
  const { drones } = useDronesStore();
  const { agents } = useAgentsStore();

  const [formData, setFormData] = useState({
    name: "",
    scheduled_at: "",
    drone_id: "",
    pilot_id: "",
    operator_id: "",
    zone_id: "",
    goal: "",
    status: "",
  });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (mission) {
      setFormData({
        name: mission.name,
        scheduled_at: mission.scheduled_at
          ? mission.scheduled_at.substring(0, 16)
          : "",
        drone_id: mission.drone_id.toString(),
        pilot_id: mission.pilot_id.toString(),
        operator_id: mission.operator_id.toString(),
        zone_id: mission.zone_id.toString(),
        goal: mission.goal,
        status: mission.status,
      });
    }
  }, [mission]);

  const handleSave = async () => {
    if (!mission) return;
    setIsLoading(true);

    const session = await getClientSession();
    const token = session?.token;

    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL;
      const payload = {
        ...formData,
        drone_id: parseInt(formData.drone_id),
        pilot_id: parseInt(formData.pilot_id),
        operator_id: parseInt(formData.operator_id) || 0,
        zone_id: parseInt(formData.zone_id) || 0,
      };

      const response = await fetch(
        `${API_URL}/missions/management/${mission.id}/`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        },
      );

      if (!response.ok) throw new Error("Failed to update mission");

      const updatedMission: Mission = await response.json();
      useMissionsStore.getState().updateMission(mission.id, updatedMission);

      toast.success("Mission mise à jour avec succès");
      onOpenChange(false);
    } catch (error) {
      console.error("Error updating mission:", error);
      toast.error("Erreur lors de la mise à jour");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>Modifier la Mission</DialogTitle>
          <DialogDescription>
            Modifiez les détails de la mission de surveillance.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="edit-name">Nom</Label>
            <Input
              id="edit-name"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label>Statut</Label>
              <Select
                value={formData.status}
                onValueChange={(val) =>
                  setFormData({ ...formData, status: val })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="planned">Planifiée</SelectItem>
                  <SelectItem value="in_progress">En cours</SelectItem>
                  <SelectItem value="completed">Terminée</SelectItem>
                  <SelectItem value="canceled">Annulée</SelectItem>
                  <SelectItem value="on-hold">En attente</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-date">Date prévue</Label>
              <Input
                id="edit-date"
                type="datetime-local"
                value={formData.scheduled_at}
                onChange={(e) =>
                  setFormData({ ...formData, scheduled_at: e.target.value })
                }
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label>Drone</Label>
              <Select
                value={formData.drone_id}
                onValueChange={(val) =>
                  setFormData({ ...formData, drone_id: val })
                }
              >
                <SelectTrigger>
                  <SelectValue />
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
                value={formData.pilot_id}
                onValueChange={(val) =>
                  setFormData({ ...formData, pilot_id: val })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {agents.map((a) => (
                    <SelectItem key={a.id} value={a.id.toString()}>
                      {a.first_name} {a.last_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="edit-goal">Objectif</Label>
            <Input
              id="edit-goal"
              value={formData.goal}
              onChange={(e) =>
                setFormData({ ...formData, goal: e.target.value })
              }
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Annuler
          </Button>
          <Button onClick={handleSave} disabled={isLoading}>
            {isLoading ? <Spinner /> : "Enregistrer"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
