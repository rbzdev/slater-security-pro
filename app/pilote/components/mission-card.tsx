"use client";

import { Mission } from "./types";
import { Icon } from "@iconify/react";

interface MissionCardProps {
  mission: Mission;
  onOpenDetails: (mission: Mission) => void;
}

export function MissionCard({ mission, onOpenDetails }: MissionCardProps) {
  const getStatusLabel = (status: string) => {
    switch (status) {
      case "planned":
        return "Planifiée";
      case "in_progress":
        return "En cours";
      case "completed":
        return "Terminée";
      default:
        return status;
    }
  };

  return (
    <div className="pilote-card">
      <div className="pilote-card-header">
        <h3 className="pilote-card-title">{mission.name}</h3>
        <p className="pilote-card-description">{mission.zone_name}</p>
        <span className="pilote-badge badge-primary">
          {getStatusLabel(mission.status)}
        </span>
      </div>

      <div className="pilote-card-content" style={{ padding: "16px 0" }}>
        <div
          style={{
            marginBottom: "16px",
            fontSize: "12px",
            display: "flex",
            alignItems: "center",
            gap: "16px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              width: "fit-content",
              padding: "5px 10px",
              borderRadius: "7px",
              backgroundColor: "#da8300",
              color: "#fff",
            }}
          >
            <Icon
              icon="material-symbols-light:drone-2"
              style={{ fontSize: "30px" }}
            />{" "}
            <span style={{ fontSize: "20px" }}>{mission.drone_name}</span>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              width: "fit-content",
              padding: "5px 10px",
              borderRadius: "7px",
              backgroundColor: "#009d44",
              color: "#fff",
            }}
          >
            <Icon icon="mdi:clock-outline" style={{ fontSize: "30px" }} />{" "}
            <span style={{ fontSize: "20px" }}>
              {new Date(mission.scheduled_at).toLocaleTimeString("fr-FR", {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>
          </div>
        </div>
        <button
          className="pilote-button"
          onClick={() => onOpenDetails(mission)}
        >
          Voir les instructions
        </button>
      </div>
    </div>
  );
}
