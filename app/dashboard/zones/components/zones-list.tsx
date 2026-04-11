"use client";

import { useZonesStore, Zone } from "@/lib/Stores/zones-store";
import { useState } from "react";
import { getClientSession } from "@/lib/actions/user";
import { toast } from "sonner";
import { highlightText } from "@/lib/highlight";

import { ProtectedContent } from "@/features/authorization/ProtectedContent";

// UI Components
import { Button } from "@/components/ui/button";
import { Icon } from "@iconify/react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/loader";
import { ZoneDetails } from "./zone-details";
import { ZoneEdit } from "./zone-edit";

interface ZonesListProps {
  searchTerm?: string;
  sortBy?: string;
}

export default function ZonesList({
  searchTerm = "",
  sortBy = "name",
}: ZonesListProps) {
  const { zones } = useZonesStore();
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [selectedZone, setSelectedZone] = useState<Zone | null>(null);
  const [isDetailsDialogOpen, setIsDetailsDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [zoneToDelete, setZoneToDelete] = useState<Zone | null>(null);

  // Filtrer et trier les zones
  const safeZones = Array.isArray(zones) ? zones : [];
  const filteredAndSortedZones = safeZones
    .filter((zone) => {
      if (!searchTerm) return true;
      const search = searchTerm.toLowerCase();
      return (
        zone.name.toLowerCase().includes(search) ||
        zone.zone_type.toLowerCase().includes(search) ||
        zone.alert_severity.toLowerCase().includes(search)
      );
    })
    .sort((a, b) => {
      switch (sortBy) {
        case "zone_type":
          return a.zone_type.localeCompare(b.zone_type);
        case "alert_severity":
          const severityOrder = { low: 1, medium: 2, high: 3, critical: 4 };
          return (
            (severityOrder[a.alert_severity] || 0) -
            (severityOrder[b.alert_severity] || 0)
          );
        case "name":
        default:
          return a.name.localeCompare(b.name);
      }
    });

  const API_URL = process.env.NEXT_PUBLIC_API_URL;

  // Delete Zone
  const handleDelete = async (zoneId: number) => {
    setDeletingId(zoneId);
    const session = await getClientSession();
    const token = session?.token;
    try {
      const response = await fetch(`${API_URL}/zones/${zoneId}/`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      if (response.ok) {
        toast.success("Zone supprimée avec succès");
        useZonesStore.getState().removeZone(zoneId);
      } else {
        toast.error("Échec de la suppression de la zone");
      }
    } catch (error) {
      console.error(error);
      toast.error("Erreur lors de la suppression");
    } finally {
      setDeletingId(null);
    }
  };

  const handleViewZone = (zone: Zone) => {
    setSelectedZone(zone);
    setIsDetailsDialogOpen(true);
  };

  const handleEditZone = (zone: Zone) => {
    setSelectedZone(zone);
    setIsEditDialogOpen(true);
  };

  const handleDeleteClick = (zone: Zone) => {
    setZoneToDelete(zone);
    setIsDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!zoneToDelete) return;
    await handleDelete(zoneToDelete.id);
    setIsDeleteDialogOpen(false);
    setZoneToDelete(null);
  };

  if (!zones || !Array.isArray(zones) || zones.length === 0) {
    return (
      <div className="flex flex-col h-100 items-center justify-center py-10">
        <Icon
          icon="lets-icons:map-light"
          className="inline-block text-7xl dark:text-9xl text-primary/50"
        />
        <p className="mt-4 text-muted-foreground">Aucune zone trouvée.</p>
      </div>
    );
  }

  if (filteredAndSortedZones.length === 0) {
    return (
      <div className="flex flex-col h-100 items-center justify-center mt-4 py-10">
        <Icon
          icon="fa7-solid:magnifying-glass"
          className="inline-block text-7xl dark:text-9xl text-accent"
        />
        <p className="mt-4 text-muted-foreground">
          Aucune zone ne correspond à votre recherche.
        </p>
      </div>
    );
  }

  return (
    <div className="mt-4">
      <h2 className="text-xl font-semibold mb-4">Gestion des Zones</h2>
      <div className="overflow-x-auto border rounded-xl">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-gray-100 dark:bg-gray-100/10">
              <th className="border-b border-accent px-4 py-3 text-left">
                Zone
              </th>
              <th className="border-b border-accent px-4 py-3 text-left">
                Type
              </th>
              <th className="border-b border-accent px-4 py-3 text-left">
                Sévérité
              </th>
              <th className="border-b border-accent px-4 py-3 text-left">
                Points
              </th>
              <th className="border-b border-accent px-4 py-3 text-left">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {filteredAndSortedZones.map((zone) => (
              <tr
                key={zone.id}
                className="hover:bg-primary/5 transition-colors"
              >
                <td className="border-b border-accent px-4 py-3">
                  <div className="font-medium">
                    {highlightText(zone.name, searchTerm)}
                  </div>
                  <div className="text-xs text-muted-foreground line-clamp-1">
                    {zone.description}
                  </div>
                </td>
                <td className="border-b border-accent px-4 py-3">
                  <span className="px-2 py-1 rounded-full text-xs font-medium border bg-primary/10 border-primary/20">
                    {zone.zone_type}
                  </span>
                </td>
                <td className="border-b border-accent px-4 py-3">
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-medium border ${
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
                      ? "Critique"
                      : zone.alert_severity === "high"
                        ? "Élevée"
                        : zone.alert_severity === "medium"
                          ? "Moyenne"
                          : "Faible"}
                  </span>
                </td>
                <td className="border-b border-accent px-4 py-3">
                  <span className="text-sm text-muted-foreground">
                    {zone.coordinates?.length || 0} points
                  </span>
                </td>
                <td className="border-b border-accent px-4 py-3">
                  <div className="flex gap-1">
                    <ProtectedContent permission={["EXPLORE_ZONES"]}>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleViewZone(zone)}
                      >
                        <Icon icon="solar:eye-bold" className="text-lg" />
                      </Button>
                    </ProtectedContent>
                    <ProtectedContent permission={["MANAGE_ZONES"]}>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEditZone(zone)}
                      >
                        <Icon icon="basil:edit-outline" className="text-lg" />
                      </Button>
                    </ProtectedContent>

                    <ProtectedContent permission={["MANAGE_ZONES"]}>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteClick(zone)}
                        disabled={deletingId === zone.id}
                      >
                        <Icon
                          icon="ant-design:delete-outlined"
                          className="text-lg text-destructive"
                        />
                      </Button>
                    </ProtectedContent>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirmer la suppression</DialogTitle>
            <DialogDescription>
              Êtes-vous sûr de vouloir supprimer la zone{" "}
              <span className="text-primary font-bold">
                {zoneToDelete?.name}
              </span>{" "}
              ? Cette action est irréversible.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsDeleteDialogOpen(false)}
              disabled={deletingId !== null}
            >
              Annuler
            </Button>
            <Button
              variant="destructive"
              onClick={confirmDelete}
              disabled={deletingId !== null}
            >
              {deletingId !== null ? (
                <>
                  <Spinner /> Suppression...
                </>
              ) : (
                "Supprimer"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ZoneDetails
        zone={selectedZone}
        open={isDetailsDialogOpen}
        onOpenChange={setIsDetailsDialogOpen}
      />

      <ZoneEdit
        zone={selectedZone}
        open={isEditDialogOpen}
        onOpenChange={setIsEditDialogOpen}
      />
    </div>
  );
}
