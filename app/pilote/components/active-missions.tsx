"use client";

import { Icon } from "@iconify/react";
import { MissionCard } from "./mission-card";
import { Mission } from "./types";
import { useState } from "react";
import { getSession } from "@/lib/session";
import { toast } from "sonner";

interface ActiveMissionsProps {
  missions: Mission[];
  onOpenDetails: (mission: Mission) => void;
  onDashboardRefresh?: () => void | Promise<void>;
}

export function ActiveMissions({
  missions,
  onOpenDetails,
  onDashboardRefresh,
}: ActiveMissionsProps) {
  const [loading, setLoading] = useState(false);

  const API_URL = process.env.NEXT_PUBLIC_API_URL;

  const missionsInProgress = missions.filter((m) => m.status === "in_progress");

  // Function to stop a mission
  const handleStopMission = async (mission: Mission) => {
    try {
      setLoading(true);

      const session = await getSession();

      const response = await fetch(
        `${API_URL}/missions/management/${mission.id}/make_end/`,

        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session?.token}`,
          },
        },
      );
      const data = await response.json().catch(() => ({}));

      if (response.ok) {
        toast.success("Mission arrêtée avec succès");
        window.dispatchEvent(new CustomEvent("dji-stop-live"));
        await onDashboardRefresh?.();
      } else {
        toast.error(
          typeof data.error === "string"
            ? data.error
            : "Erreur lors de l'arrêt de la mission",
        );
      }
    } catch (error) {
      console.error(error);
      toast.error("Erreur lors de l'arrêt de la mission");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pilote-card">
      <div className="pilote-card-header">
        <h2 className="pilote-card-title">En Mission</h2>
        <p className="pilote-card-description">
          Missions actuellement sous votre responsabilité opérationnelle.
        </p>
      </div>
      <div className="pilote-card-content">
        {missions.length ? (
          <div className="pilote-dashboard-grid">
            {missions.map((m) => (
              <MissionCard
                key={m.id}
                mission={m}
                onOpenDetails={onOpenDetails}
              />
            ))}
          </div>
        ) : (
          <div className="pilote-no-missions">
            <Icon icon="mynaui:flag-solid" width={48} height={48} />
            <p className="pilote-subtitle">
              Aucune mission en cours pour le moment.
            </p>
          </div>
        )}
      </div>

      {missionsInProgress.length > 0 && (
        <button
          type="button"
          className="pilote-button"
          style={{ backgroundColor: "#f59e0b" }}
          disabled={loading}
          onClick={() => handleStopMission(missionsInProgress[0])}
        >
          {loading ? "Arrêt…" : "Arrêter la mission"}
        </button>
      )}
    </div>
  );
}
