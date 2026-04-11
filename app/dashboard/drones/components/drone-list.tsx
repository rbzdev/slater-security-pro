"use client";

import { ProtectedContent } from "@/features/authorization/ProtectedContent";
import { useDronesStore } from "@/lib/Stores/drones-store";
import { useState } from "react";
import dynamic from "next/dynamic";
import { getClientSession } from "@/lib/actions/user";
import { toast } from "sonner";
import { highlightText } from "@/lib/highlight";

// UI Components
import { Button } from "@/components/ui/button";
import { Icon } from "@iconify/react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { AssignDroneDialog } from "./assign-drone-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/loader";
import { DroneDetails } from "./drone-details";
import { DroneEdit } from "./drone-edit";

const DroneMap = dynamic(() => import("./drone-map"), {
  ssr: false,
  loading: () => (
    <div className="h-[400px] w-full bg-accent/20 animate-pulse rounded-lg flex items-center justify-center">
      Chargement de la carte...
    </div>
  ),
});

interface DronesListProps {
  searchTerm?: string;
  sortBy?: string;
}

export default function DronesList({
  searchTerm = "",
  sortBy = "date_created",
}: DronesListProps) {
  const { drones } = useDronesStore();
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [selectedDrone, setSelectedDrone] = useState<any>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedDroneForDetails, setSelectedDroneForDetails] =
    useState<any>(null);
  const [isDetailsDialogOpen, setIsDetailsDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isAssignDialogOpen, setIsAssignDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [droneToDelete, setDroneToDelete] = useState<any>(null);

  // Filtrer et trier les drones
  const filteredAndSortedDrones = drones
    .filter((drone) => {
      if (!searchTerm) return true;
      const search = searchTerm.toLowerCase();
      return (
        drone.name.toLowerCase().includes(search) ||
        drone.status.toLowerCase().includes(search) ||
        (drone.serial_number &&
          drone.serial_number.toLowerCase().includes(search))
      );
    })
    .sort((a, b) => {
      switch (sortBy) {
        case "name":
          return a.name.localeCompare(b.name);
        case "status":
          return a.status.localeCompare(b.status);
        case "date_created":
        default:
          return (
            new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
          );
      }
    });

  // Delete a drone via his ID
  const API_URL = process.env.NEXT_PUBLIC_API_URL;

  const handleDelete = async (droneId: number) => {
    setDeletingId(droneId);
    // Get user session Token ( Decrypted )
    const session = await getClientSession();
    const token = session?.token;
    // console.log(`Delete drone with ID: ${droneId}`);
    try {
      const response = await fetch(`${API_URL}/drones/${droneId}/delete/`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      if (response.ok) {
        // Successfully deleted
        console.log(`Drone with ID: ${droneId} deleted successfully.`);
        toast.success("Drone supprimé avec succès");

        // Refresh the list or update state here
        useDronesStore.getState().removeDrone(droneId);

        toast.success("Drone supprimé avec succès");
      } else {
        console.error(`Failed to delete drone with ID: ${droneId}.`);
        toast.error("Échec de la suppression du drone");
      }
    } catch (error) {
      console.error(error);
      toast.error("Erreur lors de la suppression");
    } finally {
      setDeletingId(null);
    }
  };

  const handleViewDrone = (drone: any) => {
    setSelectedDroneForDetails(drone);
    setIsDetailsDialogOpen(true);
  };

  const handleEditDrone = (drone: any) => {
    setSelectedDroneForDetails(drone);
    setIsEditDialogOpen(true);
  };

  const handleAssignDrone = (drone: any) => {
    setSelectedDroneForDetails(drone);
    setIsAssignDialogOpen(true);
  };

  const handleDeleteClick = (drone: any) => {
    setDroneToDelete(drone);
    setIsDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!droneToDelete) return;
    await handleDelete(droneToDelete.id);
    setIsDeleteDialogOpen(false);
    setDroneToDelete(null);
  };

  // DEBUG
  // drones ? console.log('Drones data:', drones) : console.log('No drones data provided');

  if (!drones || !Array.isArray(drones) || drones.length === 0) {
    return (
      <div className="flex flex-col h-100 items-center justify-center">
        <Icon
          icon="icon-park-twotone:drone"
          className="inline-block text-7xl dark:text-9xl text-red-400"
        />
        Aucun drone trouvé ou données invalides.
        <Button variant="default" className="mt-4">
          <span>Actualiser</span>
          <Icon icon="icon-park-outline:refresh" />
        </Button>
      </div>
    );
  }

  if (filteredAndSortedDrones.length === 0) {
    return (
      <div className="flex flex-col h-100 items-center justify-center mt-4">
        <Icon
          icon="fa7-solid:magnifying-glass"
          className="inline-block text-7xl dark:text-9xl text-accent"
        />
        Aucun drone ne correspond à votre recherche.
      </div>
    );
  }

  return (
    <div className="mt-4">
      <h2 className="text-xl font-semibold mb-4">
        Flotte de Drones de Surveillance
      </h2>
      <div className="overflow-x-hidden border rounded-t-xl!">
        <table className="w-full border-collapse    ">
          <thead className="">
            <tr className="bg-gray-100 dark:bg-gray-100/10">
              {/* <th className="border border-accent px-4 py-2 text-left ">ID</th> */}
              <th className="border border-accent px-4 py-2 text-left">Nom</th>
              {/* <th className="border border-accent px-4 py-2 text-left"> batterie (Dernière fois) </th> */}
              <th className="border border-accent px-4 py-2 text-left">
                {" "}
                Numéro de serie{" "}
              </th>
              <th className="border border-accent px-4 py-2 text-left">
                Dernière posittion{" "}
              </th>
              <th className="border border-accent px-4 py-2 text-left">
                Statut
              </th>
              {/* <th className="border border-accent px-4 py-2 text-left">Créé le</th> */}
              <th className="border border-accent px-4 py-2 text-left">
                Modifié
              </th>
              <th className="border border-accent px-4 py-2 text-left">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {filteredAndSortedDrones.map((drone) => (
              <tr key={drone.id} className="hover:bg-primary/10 ">
                {/* <td className="border border-accent px-4 py-2 text-sm font-mono">{drone.id}</td> */}
                <td className="border border-accent  px-4 py-2">
                  {highlightText(drone.name, searchTerm)}
                </td>
                {/* <td className="border border-accent px-4 py-2 text-center">{drone.last_battery_level || "-"}</td> */}
                <td className="border border-accent px-4 py-2 text-">
                  {drone.serial_number
                    ? highlightText(drone.serial_number, searchTerm)
                    : "-"}
                </td>
                {/* Last position */}
                <td className="border border-accent px-4 py-2">
                  <Button
                    variant="ghost"
                    onClick={() => {
                      setSelectedDrone(drone);
                      setDialogOpen(true);
                    }}
                    size={"sm"}
                    className="text-primary hover:bg-primary hover:text-white dark:hover:bg-primary "
                  >
                    <Icon icon="gis:map-route" className=" h-4 w-4" />
                    Voir sur la carte
                  </Button>
                </td>
                <td className="border border-accent px-4 py-2">
                  <span
                    className={`px-2 py-1 rounded-full text-sm flex items-center gap-1 w-fit ${
                      drone.status === "active"
                        ? "bg-green-300/50 dark:bg-green-300 text-green-800 border border-green-500"
                        : drone.status === "idle"
                          ? "bg-yellow-100 text-yellow-800"
                          : drone.status === "maintenance"
                            ? "bg-red-100 text-orange-800"
                            : drone.status === "on_mission"
                              ? "bg-green-500/20 text-emerald-500 border border-emerald-300"
                              : "bg-gray-100 text-gray-800"
                    }`}
                  >
                    {drone.status === "active" ? (
                      <>
                        <Icon icon="mdi:check-circle" className="h-4 w-4" />
                        Actif
                      </>
                    ) : drone.status === "idle" ? (
                      <>
                        <Icon icon="mdi:circle-outline" className="h-4 w-4" />
                        Inactif
                      </>
                    ) : drone.status === "maintenance" ? (
                      <>
                        <Icon
                          icon="ix:maintenance-triangle"
                          className="h-4 w-4"
                        />
                        Maintenance
                      </>
                    ) : drone.status === "on_mission" ? (
                      <>
                        <Icon icon="ph:flag-duotone" className="h-4 w-4" />
                        En mission
                      </>
                    ) : (
                      drone.status
                    )}
                  </span>
                </td>
                {/* <td className="border border-accent px-4 py-2 text-center">{drone.created_at ? new Date(drone.created_at).toLocaleDateString() : "-"}</td> */}
                <td className="border border-accent px-4 py-2 text-center">
                  {drone.updated_at
                    ? new Date(drone.updated_at).toLocaleDateString()
                    : "-"}
                </td>

                <td className="border border-accent px-4 py-2">
                  <div className="flex items-center gap-1">
                    <ProtectedContent permission="VIEW_DRONES">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleViewDrone(drone)}
                        title="Voir les détails"
                      >
                        <Icon icon="solar:eye-bold" className="text-xl" />
                      </Button>
                    </ProtectedContent>

                    {drone.status !== "on_mission" && (
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0"
                          >
                            <Icon
                              icon="solar:menu-dots-bold"
                              className="text-xl"
                            />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-48">
                          <ProtectedContent permission="UPDATE_DRONES">
                            <DropdownMenuItem
                              onClick={() => handleEditDrone(drone)}
                            >
                              <Icon
                                icon="basil:edit-outline"
                                className="mr-2 h-4 w-4"
                              />
                              Modifier
                            </DropdownMenuItem>
                          </ProtectedContent>

                          <ProtectedContent permission="ASSIGN_DRONES">
                            <DropdownMenuItem
                              onClick={() => handleAssignDrone(drone)}
                            >
                              <Icon
                                icon="mdi:domain-plus"
                                className="mr-2 h-4 w-4"
                              />
                              Assigner
                            </DropdownMenuItem>
                          </ProtectedContent>

                          <ProtectedContent permission="DELETE_DRONES">
                            <DropdownMenuItem
                              className="text-destructive focus:text-destructive"
                              onClick={() => handleDeleteClick(drone)}
                              disabled={deletingId === drone.id}
                            >
                              <Icon
                                icon="ant-design:delete-outlined"
                                className="mr-2 h-4 w-4"
                              />
                              Supprimer
                            </DropdownMenuItem>
                          </ProtectedContent>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent className="sm:max-w-2xl">
            <DialogHeader>
              <DialogTitle>Position du Drone</DialogTitle>
            </DialogHeader>
            {selectedDrone && (
              <div className="space-y-4">
                <div className="text-sm text-muted-foreground">
                  {selectedDrone.last_position ? (
                    <>
                      Coordonnées :{" "}
                      {typeof selectedDrone.last_position === "string"
                        ? selectedDrone.last_position
                        : `${selectedDrone.last_position.latitude}, ${selectedDrone.last_position.longitude}`}
                    </>
                  ) : (
                    "Position non disponible"
                  )}
                </div>
                <DroneMap
                  position={
                    selectedDrone.last_position &&
                    typeof selectedDrone.last_position !== "string"
                      ? selectedDrone.last_position
                      : undefined
                  }
                  droneName={selectedDrone.name}
                />
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Drone Details Dialog */}
        <DroneDetails
          drone={selectedDroneForDetails}
          open={isDetailsDialogOpen}
          onOpenChange={setIsDetailsDialogOpen}
        />

        {/* Drone Edit Dialog */}
        <DroneEdit
          drone={selectedDroneForDetails}
          open={isEditDialogOpen}
          onOpenChange={setIsEditDialogOpen}
        />

        {/* Drone Assign Dialog */}
        <AssignDroneDialog
          drone={selectedDroneForDetails}
          open={isAssignDialogOpen}
          onOpenChange={setIsAssignDialogOpen}
        />

        {/* Delete Confirmation Dialog */}
        <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Confirmer la suppression</DialogTitle>
              <DialogDescription>
                Êtes-vous sûr de vouloir supprimer le drone{" "}
                <span className="text-primary font-bold">
                  {droneToDelete?.name}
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
      </div>
    </div>
  );
}
