"use client";

import { MissionCard } from "./mission-card";
import { DashboardData, Mission } from "./types";

interface InterventionPlanningProps {
  data: DashboardData | null;
  onOpenDetails: (mission: Mission) => void;
}

export function InterventionPlanning({
  data,
  onOpenDetails,
}: InterventionPlanningProps) {
  return (
    <div
      style={{
        maxWidth: "1280px",
        margin: "0 auto",
        padding: "32px 0",
        backgroundColor: "#ffffff",
      }}
    >
      <h2
        style={{
          fontSize: "28px",
          fontWeight: "800",
          color: "#111827",
          margin: "10px 0",
        }}
      >
        Planning des interventions
      </h2>

      <div style={{ marginTop: "20px" }}>
        <h3
          style={{
            fontSize: "16px",
            color: "#6b7280",
            marginBottom: "16px",
          }}
        >
          Aujourd'hui
        </h3>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
            gap: "24px",
          }}
        >
          {data?.today.length ? (
            data.today.map((m) => (
              <MissionCard
                key={m.id}
                mission={m}
                onOpenDetails={onOpenDetails}
              />
            ))
          ) : (
            <p
              style={{
                fontSize: "14px",
                color: "#6b7280",
                marginBottom: "16px",
              }}
            >
              Aucune mission pour aujourd'hui.
            </p>
          )}
        </div>
      </div>

      <div style={{ marginTop: "40px" }}>
        <h3
          style={{
            fontSize: "16px",
            color: "#6b7280",
            marginBottom: "16px",
          }}
        >
          Cette semaine
        </h3>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
            gap: "24px",
          }}
        >
          {data?.this_week.length ? (
            data.this_week.map((m) => (
              <MissionCard
                key={m.id}
                mission={m}
                onOpenDetails={onOpenDetails}
              />
            ))
          ) : (
            <p
              style={{
                fontSize: "14px",
                color: "#6b7280",
                marginBottom: "16px",
              }}
            >
              Aucune mission pour cette semaine.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
