"use client";

import { User, getUserDisplayName } from "@/lib/types/user";

interface DashboardHeaderProps {
  user: User | null;
}

export function DashboardHeader({ user }: DashboardHeaderProps) {
  return (
    <div
      style={{
        padding: "20px 0",
        borderLeft: "2px solid #257CDE",
        paddingLeft: "8px",
      }}
    >
      <div
        style={{
          color: "#257CDE",
          fontWeight: "500",
          fontSize: "12px",
          textTransform: "uppercase",
          marginBottom: "8px",
        }}
      >
        Tableau de Bord Pilote
      </div>
      <h1 className="pilote-title">Bonjour, {getUserDisplayName(user, "Pilote")}</h1>
    </div>
  );
}
