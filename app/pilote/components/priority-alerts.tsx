"use client";

import { useState } from "react";
import { Mission } from "./types";
import { getSession } from "@/lib/session";
import { toast } from "sonner";

interface PriorityAlertsProps {
  missions: Mission[];
  onOpenDetails: (mission: Mission) => void;
  onDashboardRefresh?: () => void | Promise<void>;
}

export function PriorityAlerts({
  missions,
  onOpenDetails,
  onDashboardRefresh,
}: PriorityAlertsProps) {
  const [loading, setLoading] = useState(false);

  const API_URL = process.env.NEXT_PUBLIC_API_URL;

  // Function to start a mission
  const handleStartMission = async (mission: Mission) => {
    try {
      setLoading(true);

      const session = await getSession();

      const response = await fetch(
        `${API_URL}/missions/management/${mission.id}/make_start/`,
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
        toast.success("Mission démarrée avec succès");
        await onDashboardRefresh?.();
      } else {
        toast.error(
          typeof data.error === "string"
            ? data.error
            : "Erreur lors du démarrage de la mission",
        );
      }
    } catch (error) {
      console.error(error);
      toast.error("Erreur lors du démarrage de la mission");
    } finally {
      setLoading(false);
    }
  };

  // http://192.168.1.163:8080/api/v1/missions/management/{id}/make_start/
  return (
    <div className="pilote-card">
      <div className="pilote-card-header">
        <h2 className="pilote-card-title" style={{ color: "#f59e0b" }}>
          Priorités
        </h2>
        <p className="pilote-card-description">
          Missions prêtes pour le décollage
        </p>
      </div>
      <div className="pilote-card-content">
        <div style={{ fontSize: "32px", fontWeight: "bold", margin: "10px 0" }}>
          {missions.length}{" "}
          <span style={{ fontSize: "14px", color: "#6b7280" }}>Missions</span>
        </div>

        <div className="mission-list">
          {missions.slice(0, 2).map((m) => (
            <div
              key={m.id}
              className="pilote-card"
              style={{
                cursor: "pointer",
                padding: "10px",
                marginBottom: "10px",
              }}
              onClick={() => onOpenDetails(m)}
            >
              <div style={{ fontWeight: "bold", fontSize: "14px" }}>
                {m.name}
              </div>
              <div style={{ fontSize: "12px", color: "#6b7280" }}>
                {m.zone_name}
              </div>
            </div>
          ))}
          {missions.length === 0 && (
            <p className="pilote-subtitle">Pas d'alerte en attente.</p>
          )}
        </div>

        {/* START MISSION */}
        {missions.length > 0 && (
          <button
            className="pilote-button"
            onClick={() => handleStartMission(missions[0])}
            disabled={loading}
          >
            {loading ? "Démarrage..." : "Démarrer la mission"}
          </button>
        )}
      </div>
    </div>
  );
}
