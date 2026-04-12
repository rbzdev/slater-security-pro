"use client";

import { ProtectedContent } from "@/features/authorization/ProtectedContent";
import { useAuthorization } from "@/features/authorization/useAuthorization";
import { RoleEnum } from "@/features/authorization/role";
import {
  useMissionsStore,
  type Mission,
  type MissionReportMini,
} from "@/lib/Stores/missions-store";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { getClientSession } from "@/lib/actions/user";
import { toast } from "sonner";
import { highlightText } from "@/lib/highlight";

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
import { MissionDetails } from "./mission-details";
import { MissionEdit } from "./mission-edit";
import { MissionVideoLive } from "./mission-video-live";
// import { MissionReport } from "./mission-report";

interface MissionsListProps {
  searchTerm?: string;
  sortBy?: string;
}

export default function MissionsList({
  searchTerm = "",
  sortBy = "scheduled_at",
}: MissionsListProps) {
  const { missions } = useMissionsStore();
  const { getUserRole } = useAuthorization();
  const userRole = getUserRole();
  const router = useRouter();
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [selectedMission, setSelectedMission] = useState<any>(null);
  const [isDetailsDialogOpen, setIsDetailsDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isVideoDialogOpen, setIsVideoDialogOpen] = useState(false);
  const [isReportDialogOpen, setIsReportDialogOpen] = useState(false);
  const [isViewReportDialogOpen, setIsViewReportDialogOpen] = useState(false);
  const [missionToDelete, setMissionToDelete] = useState<any>(null);
  const [missionForReportView, setMissionForReportView] =
    useState<Mission | null>(null);
  const [reportDownloadLoading, setReportDownloadLoading] = useState(false);

  const [reportNotes, setReportNotes] = useState("");
  const [isReportSubmitting, setIsReportSubmitting] = useState(false);

  // DEBUG
  // if (missions) {
  //   console.log("Toutes les missions récupérées : ", missions);
  // }

  // Filtrer et trier les missions
  const filteredAndSortedMissions = missions
    .filter((mission) => {
      if (!searchTerm) return true;
      const search = searchTerm.toLowerCase();
      return (
        mission.name.toLowerCase().includes(search) ||
        mission.status.toLowerCase().includes(search) ||
        mission.drone_name.toLowerCase().includes(search) ||
        mission.pilot_name.toLowerCase().includes(search)
      );
    })
    .sort((a, b) => {
      switch (sortBy) {
        case "name":
          return a.name.localeCompare(b.name);
        case "status":
          return a.status.localeCompare(b.status);
        case "scheduled_at":
        default:
          return (
            new Date(b.scheduled_at).getTime() -
            new Date(a.scheduled_at).getTime()
          );
      }
    });

  const API_URL = process.env.NEXT_PUBLIC_API_URL;

  const handleDelete = async (missionId: number) => {
    setDeletingId(missionId);
    const session = await getClientSession();
    const token = session?.token;
    try {
      const response = await fetch(
        `${API_URL}/missions/management/${missionId}/delete/`,
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        },
      );
      if (response.ok) {
        toast.success("Mission supprimée avec succès");
        useMissionsStore.getState().removeMission(missionId);
      } else {
        toast.error("Échec de la suppression de la mission");
      }
    } catch (error) {
      console.error(error);
      toast.error("Erreur lors de la suppression");
    } finally {
      setDeletingId(null);
    }
  };

  const handleViewMission = (mission: any) => {
    setSelectedMission(mission);
    setIsDetailsDialogOpen(true);
  };

  const handleEditMission = (mission: any) => {
    setSelectedMission(mission);
    setIsEditDialogOpen(true);
  };

  const handleDeleteClick = (mission: any) => {
    setMissionToDelete(mission);
    setIsDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!missionToDelete) return;
    await handleDelete(missionToDelete.id);
    setIsDeleteDialogOpen(false);
    setMissionToDelete(null);
  };

  const handleFormalStartMission = async (mission: any) => {
    const session = await getClientSession();
    const token = session?.token;
    try {
      const response = await fetch(
        `${API_URL}/missions/management/${mission.id}/start/`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        },
      );
      if (response.ok) {
        toast.success("Mission formellement démarrée (En attente du pilote)");
        useMissionsStore
          .getState()
          .updateMission(mission.id, { status: "waiting_start" });
      } else {
        toast.error("Échec du démarrage formel");
      }
    } catch (error) {
      console.error(error);
      toast.error("Erreur lors du démarrage formel");
    }
  };

  const handleStartMission = async (mission: any) => {
    const session = await getClientSession();
    const token = session?.token;
    try {
      const response = await fetch(
        `${API_URL}/missions/management/${mission.id}/make_start/`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        },
      );
      if (response.ok) {
        toast.success("Mission activée avec succès par le pilote");
        useMissionsStore
          .getState()
          .updateMission(mission.id, { status: "in_progress" });
      } else {
        toast.error("Échec de l'activation par le pilote");
      }
    } catch (error) {
      console.error(error);
      toast.error("Erreur lors de l'activation");
    }
  };

  const handleAbortMission = async (mission: any) => {
    const session = await getClientSession();
    const token = session?.token;
    try {
      const response = await fetch(
        `${API_URL}/missions/management/${mission.id}/abort/`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        },
      );
      if (response.ok) {
        toast.success("Mission annulée avec succès");
        useMissionsStore
          .getState()
          .updateMission(mission.id, { status: "aborted" });
      } else {
        toast.error("Échec de l'annulation de la mission");
      }
    } catch (error) {
      console.error(error);
      toast.error("Erreur lors de l'annulation");
    }
  };

  const handleCompleteMission = async (mission: any) => {
    const session = await getClientSession();
    const token = session?.token;
    try {
      const response = await fetch(
        `${API_URL}/missions/management/${mission.id}/complete/`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        },
      );
      if (response.ok) {
        toast.success("Mission formellement terminée");
        useMissionsStore
          .getState()
          .updateMission(mission.id, { status: "completed" });
      } else {
        toast.error("Échec de la finalisation de la mission");
      }
    } catch (error) {
      console.error(error);
      toast.error("Erreur lors de la finalisation");
    }
  };

  const handleAddReport = (mission: any) => {
    setSelectedMission(mission);
    setReportNotes("");
    setIsReportDialogOpen(true);
  };

  const handleSubmitReport = async () => {
    if (!selectedMission) return;

    setIsReportSubmitting(true);
    const session = await getClientSession();
    const token = session?.token;

    try {
      const response = await fetch(`${API_URL}/reports/generate/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          mission_id: selectedMission.id,
          notes: reportNotes,
        }),
      });

      const data = await response.json().catch(() => null);

      if (response.ok) {
        toast.success("Rapport généré avec succès");
        const payload = data as {
          id: number;
          drone_name?: string;
          generated_at?: string;
          supervisor_notes?: string;
        };
        if (selectedMission && payload?.id) {
          const mini: MissionReportMini = {
            id: payload.id,
            drone_name: payload.drone_name ?? selectedMission.drone_name,
            generated_at: payload.generated_at,
            generated_by: selectedMission.operator_name,
            supervisor_notes: payload.supervisor_notes ?? reportNotes,
          };
          useMissionsStore
            .getState()
            .updateMission(selectedMission.id, { has_report: mini });
        }
        setIsReportDialogOpen(false);
        setReportNotes("");
      } else {
        toast.error(data?.error || "Échec de la soumission du rapport");
      }
    } catch (error) {
      console.error(error);
      toast.error("Erreur lors de la soumission du rapport");
    } finally {
      setIsReportSubmitting(false);
    }
  };

  const handleViewVideo = (mission: any) => {
    setSelectedMission(mission);
    setIsVideoDialogOpen(true);
  };

  const handleViewPlayback = (mission: any) => {
    router.push(`/dashboard/missions/${mission.id}/playback`);
  };

  const handleViewReportSummary = (mission: Mission) => {
    setMissionForReportView(mission);
    setIsViewReportDialogOpen(true);
  };

  const handleDownloadReportPdf = async () => {
    const report = missionForReportView?.has_report;
    if (!report?.id || !missionForReportView) return;
    setReportDownloadLoading(true);
    try {
      const session = await getClientSession();
      const token = session?.token;
      const res = await fetch(`${API_URL}/reports/${report.id}/download/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        toast.error("Téléchargement du PDF impossible");
        return;
      }
      const blob = await res.blob();
      const href = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = href;
      a.download = `Rapport_${missionForReportView.uuid}.pdf`;
      a.click();
      URL.revokeObjectURL(href);
      toast.success("PDF téléchargé");
    } catch (e) {
      console.error(e);
      toast.error("Erreur lors du téléchargement");
    } finally {
      setReportDownloadLoading(false);
    }
  };

  const hasReportData = (
    m: Mission,
  ): m is Mission & { has_report: MissionReportMini } =>
    m.status === "completed" &&
    m.has_report != null &&
    typeof m.has_report === "object" &&
    typeof m.has_report.id === "number";

  /** Rapport déjà présent (API has_report), toute mission — pour masquer « ajouter » côté opérateur. */
  const missionHasAnyReport = (m: Mission) =>
    m.has_report != null &&
    typeof m.has_report === "object" &&
    typeof (m.has_report as MissionReportMini).id === "number";

  /** Opérateur : ajout de rapport uniquement après clôture complète (`completed`) et sans rapport. */
  const showAddMissionReportButton = (m: Mission) => {
    if (userRole === RoleEnum.OPERATEUR_SURVEILLANCE) {
      return m.status === "completed" && !missionHasAnyReport(m);
    }
    return true;
  };

  if (!missions || !Array.isArray(missions) || missions.length === 0) {
    return (
      <div className="flex flex-col h-100 items-center justify-center py-10">
        <Icon
          icon="solar:flag-2-bold-duotone"
          className="inline-block text-7xl dark:text-9xl text-primary/50"
        />
        <p className="mt-4 text-muted-foreground">Aucune mission trouvée.</p>
      </div>
    );
  }

  if (filteredAndSortedMissions.length === 0) {
    return (
      <div className="flex flex-col h-100 items-center justify-center mt-4 py-10">
        <Icon
          icon="fa7-solid:magnifying-glass"
          className="inline-block text-7xl dark:text-9xl text-accent"
        />
        <p className="mt-4 text-muted-foreground">
          Aucune mission ne correspond à votre recherche.
        </p>
      </div>
    );
  }

  return (
    <div className="mt-4 ">
      <h2 className="text-xl font-semibold mb-4">Gestion des Missions</h2>
      <div className="overflow-x-auto border rounded-xl">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-gray-100 dark:bg-gray-100/10">
              <th className="border-b border-accent px-4 py-3 text-left">
                Mission
              </th>
              <th className="border-b border-accent px-4 py-3 text-left">
                Statut
              </th>
              <th className="border-b border-accent px-4 py-3 text-left">
                Date Prévue
              </th>
              <th className="border-b border-accent px-4 py-3 text-left">
                Drone
              </th>
              <th className="border-b border-accent px-4 py-3 text-left">
                Pilote
              </th>
              <th className="border-b border-accent px-4 py-3 text-left">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {filteredAndSortedMissions.map((mission) => (
              <tr
                key={mission.id}
                className="hover:bg-primary/5 transition-colors"
              >
                <td className="border-b border-accent px-4 py-3">
                  <div className="font-medium">
                    {highlightText(mission.name, searchTerm)}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {mission.goal}
                  </div>
                </td>
                <td className="border-b border-accent px-4 py-3">
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-medium border ${
                      mission.status === "planned"
                        ? "bg-blue-100 text-blue-700 border-blue-200"
                        : mission.status === "waiting_start"
                          ? "bg-purple-100 text-purple-700 border-purple-200"
                          : mission.status === "in_progress"
                            ? "bg-yellow-100 text-yellow-700 border-yellow-200"
                            : mission.status === "waiting_end"
                              ? "bg-orange-100 text-orange-700 border-orange-200"
                              : mission.status === "completed"
                                ? "bg-green-100 text-green-700 border-green-200"
                                : mission.status === "aborted"
                                  ? "bg-red-100 text-red-700 border-red-200"
                                  : "bg-gray-100 text-gray-700 border-gray-200"
                    }`}
                  >
                    {mission.status === "planned"
                      ? "Planifiée"
                      : mission.status === "waiting_start"
                        ? "Formal Start OK"
                        : mission.status === "in_progress"
                          ? "En cours"
                          : mission.status === "waiting_end"
                            ? "Attente de fin"
                            : mission.status === "completed"
                              ? "Terminée"
                              : mission.status === "aborted"
                                ? "Annulée"
                                : mission.status}
                  </span>
                </td>
                <td className="border-b border-accent px-4 py-3 text-sm">
                  {new Date(mission.scheduled_at).toLocaleString()}
                </td>
                <td className="border-b border-accent px-4 py-3 text-sm">
                  {highlightText(mission.drone_name, searchTerm)}
                </td>
                <td className="border-b border-accent px-4 py-3 text-sm">
                  {highlightText(mission.pilot_name, searchTerm)}
                </td>
                <td className="border-b border-accent px-4 py-3">
                  <div className="flex gap-1">
                    <ProtectedContent permission="VIEW_MISSION">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleViewMission(mission)}
                        title="Voir la mission"
                      >
                        <Icon icon="solar:eye-bold" className="text-lg" />
                      </Button>
                    </ProtectedContent>

                    <ProtectedContent permission="FORMAL_START_MISSION">
                      {mission.status === "planned" && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleFormalStartMission(mission)}
                          className="text-purple-600 hover:text-purple-700 hover:bg-purple-100"
                          title="Lancer le formal start (Opérateur)"
                        >
                          <Icon
                            icon="codicon:debug-start"
                            className="text-lg"
                          />
                        </Button>
                      )}
                    </ProtectedContent>

                    <ProtectedContent permission="START_MISSION">
                      {mission.status === "waiting_start" && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleStartMission(mission)}
                          className="text-green-600 hover:text-green-700 hover:bg-green-100"
                          title="Démarrer la mission (Pilote)"
                        >
                          <Icon icon="solar:play-bold" className="text-lg" />
                        </Button>
                      )}
                    </ProtectedContent>

                    <ProtectedContent permission="STOP_MISSION">
                      {mission.status === "in_progress" && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleCompleteMission(mission)}
                          className="text-blue-600 hover:text-blue-700 hover:bg-blue-100"
                          title="Terminer la mission"
                        >
                          <Icon
                            icon="solar:check-circle-bold"
                            className="text-lg"
                          />
                        </Button>
                      )}
                    </ProtectedContent>

                    <ProtectedContent permission="FORMAL_END_MISSION">
                      {mission.status === "waiting_end" && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleCompleteMission(mission)}
                          className="text-green-600 hover:text-green-700 hover:bg-green-100"
                          title="Lancer le formal end (Opérateur)"
                        >
                          <Icon
                            icon="solar:check-circle-bold"
                            className="text-lg"
                          />
                        </Button>
                      )}
                    </ProtectedContent>

                    <ProtectedContent permission="UPDATE_MISSION">
                      {mission.status === "planned" && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEditMission(mission)}
                          title="Modifier la mission"
                        >
                          <Icon icon="basil:edit-outline" className="text-lg" />
                        </Button>
                      )}
                    </ProtectedContent>

                    <ProtectedContent permission="ABORT_MISSION">
                      {["in_progress", "planned"].includes(mission.status) && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleAbortMission(mission)}
                          className="text-orange-600 hover:text-orange-700 hover:bg-orange-100"
                          title="Annuler la mission"
                        >
                          <Icon
                            icon="solar:stop-circle-bold"
                            className="text-lg"
                          />
                        </Button>
                      )}
                    </ProtectedContent>

                    <ProtectedContent permission="VIEW_MISSION_REPORT">
                      {hasReportData(mission) && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleViewReportSummary(mission)}
                          title="Voir le rapport de mission"
                          className="text-emerald-600 hover:text-emerald-700 hover:bg-emerald-100 dark:hover:bg-emerald-950"
                        >
                          <Icon
                            icon="solar:document-text-bold"
                            className="text-lg"
                          />
                        </Button>
                      )}
                    </ProtectedContent>

                    <ProtectedContent permission="ADD_MISSION_REPORT">
                      {showAddMissionReportButton(mission) && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleAddReport(mission)}
                          title="Ajouter un rapport"
                        >
                          <Icon
                            icon="solar:document-add-bold"
                            className="text-lg text-blue-500"
                          />
                        </Button>
                      )}
                    </ProtectedContent>

                    <ProtectedContent permission="VIEW_MISSION_VIDEO">
                      {mission.status === "in_progress" && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleViewVideo(mission)}
                          title="Voir le flux vidéo"
                        >
                          <Icon
                            icon="solar:videocamera-record-bold"
                            className="text-lg text-purple-500"
                          />
                        </Button>
                      )}
                    </ProtectedContent>

                    <ProtectedContent permission="VIEW_MISSION_PLAYBACK">
                      {mission.status === "completed" && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleViewPlayback(mission)}
                          title="Voir le playback"
                        >
                          <Icon
                            icon="fluent:slide-play-20-regular"
                            className="text-lg text-indigo-500"
                          />
                        </Button>
                      )}
                    </ProtectedContent>

                    <ProtectedContent permission="DELETE_MISSION">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteClick(mission)}
                        disabled={deletingId === mission.id}
                        title="Supprimer la mission"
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

      <MissionDetails
        mission={selectedMission}
        open={isDetailsDialogOpen}
        onOpenChange={setIsDetailsDialogOpen}
      />

      <MissionEdit
        mission={selectedMission}
        open={isEditDialogOpen}
        onOpenChange={setIsEditDialogOpen}
      />

      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirmer la suppression</DialogTitle>
            <DialogDescription>
              Êtes-vous sûr de vouloir supprimer la mission{" "}
              <span className="text-primary font-bold">
                {missionToDelete?.name}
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

      <MissionVideoLive
        mission={selectedMission}
        open={isVideoDialogOpen}
        onOpenChange={setIsVideoDialogOpen}
      />

      <Dialog
        open={isViewReportDialogOpen}
        onOpenChange={(open) => {
          setIsViewReportDialogOpen(open);
          if (!open) setMissionForReportView(null);
        }}
      >
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Rapport de mission</DialogTitle>
            <DialogDescription>
              Mission{" "}
              <span className="text-primary font-semibold">
                {missionForReportView?.name}
              </span>
            </DialogDescription>
          </DialogHeader>
          {missionForReportView?.has_report &&
            typeof missionForReportView.has_report === "object" && (
              <div className="grid gap-3 text-sm py-2">
                <div className="grid grid-cols-[7rem_1fr] gap-2">
                  <span className="text-muted-foreground">Drone</span>
                  <span>
                    {missionForReportView.has_report.drone_name ?? "—"}
                  </span>
                </div>
                <div className="grid grid-cols-[7rem_1fr] gap-2">
                  <span className="text-muted-foreground">Généré le</span>
                  <span>
                    {missionForReportView.has_report.generated_at
                      ? new Date(
                          missionForReportView.has_report.generated_at,
                        ).toLocaleString()
                      : "—"}
                  </span>
                </div>
                <div className="grid grid-cols-[7rem_1fr] gap-2">
                  <span className="text-muted-foreground">Par</span>
                  <span>
                    {missionForReportView.has_report.generated_by ?? "—"}
                  </span>
                </div>
                <div className="space-y-1">
                  <span className="text-muted-foreground text-xs uppercase tracking-wide">
                    Notes superviseur
                  </span>
                  <p className="rounded-md border bg-muted/30 px-3 py-2 whitespace-pre-wrap min-h-[4rem]">
                    {missionForReportView.has_report.supervisor_notes?.trim()
                      ? missionForReportView.has_report.supervisor_notes
                      : "—"}
                  </p>
                </div>
              </div>
            )}
          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => setIsViewReportDialogOpen(false)}
            >
              Fermer
            </Button>
            <Button
              variant="default"
              onClick={handleDownloadReportPdf}
              disabled={
                reportDownloadLoading ||
                !missionForReportView?.has_report ||
                typeof missionForReportView.has_report !== "object"
              }
            >
              {reportDownloadLoading ? (
                <>
                  <Spinner /> Téléchargement…
                </>
              ) : (
                <>
                  <Icon icon="solar:download-bold" className="text-lg mr-2" />
                  Télécharger le PDF
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isReportDialogOpen} onOpenChange={setIsReportDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Soumettre un rapport</DialogTitle>
            <DialogDescription>
              Rédigez les notes pour générer le rapport de la mission{" "}
              <span className="text-primary font-bold">
                {selectedMission?.name}
              </span>
              .
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <label
                htmlFor="notes"
                className="text-sm font-medium leading-none"
              >
                Notes du rapport
              </label>
              <textarea
                id="notes"
                className="flex min-h-[120px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                placeholder="Entrez vos remarques, observations..."
                value={reportNotes}
                onChange={(e) => setReportNotes(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsReportDialogOpen(false)}
              disabled={isReportSubmitting}
            >
              Annuler
            </Button>
            <Button
              variant="default"
              onClick={handleSubmitReport}
              disabled={isReportSubmitting || !reportNotes.trim()}
            >
              {isReportSubmitting ? (
                <>
                  <Spinner /> Génération...
                </>
              ) : (
                "Générer le rapport"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
