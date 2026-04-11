"use client";

import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { useUser } from "@/components/UserProvider";
import { getClientSession } from "@/lib/actions/user";
import { toast } from "sonner";

// Components
import { MissionDetails } from "../dashboard/missions/components/mission-details";
import { DashboardHeader } from "./components/dashboard-header";
import { ActiveMissions } from "./components/active-missions";
import { PriorityAlerts } from "./components/priority-alerts";
import { InterventionPlanning } from "./components/intervention-planning";
import { DashboardSkeleton } from "./components/dashboard-skeleton";
import { DJIBridge } from "./dji-bridge";

// Types
import { Mission, DashboardData } from "./components/types";

export default function PilotDashboard() {
  const { user } = useUser();
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<DashboardData | null>(null);
  const [selectedMission, setSelectedMission] = useState<Mission | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [isDjiBridge, setIsDjiBridge] = useState<boolean | null>(null);

  const [rtmpUrl, setRtmpUrl] = useState<string | null>(null);

  const API_URL = process.env.NEXT_PUBLIC_API_URL;

  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      const session = await getClientSession();
      const token = session?.token;

      if (!token) {
        toast.error("Session expirée. Veuillez vous reconnecter.");
        return;
      }

      const response = await axios.get(
        `${API_URL}/missions/management/dashboard_mission/`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      setData(response.data);
      const running = response.data.in_progress ?? [];
      const firstLive = running.find(
        (m: { status?: string }) => m.status === "in_progress",
      );
      setRtmpUrl(firstLive?.media_link ?? null);
    } catch (error) {
      console.error("Failed to fetch dashboard data:", error);
      toast.error("Erreur lors de la récupération des données.");
    } finally {
      setLoading(false);
    }
  }, [API_URL]);

  // Fetch dashboard data and check for DJI Bridge
  useEffect(() => {
    fetchDashboardData();
    if (typeof window !== "undefined") {
      setIsDjiBridge(!!(window as any).djiBridge);
    }
  }, [fetchDashboardData]);

  // Handle mission details
  const handleOpenDetails = (mission: Mission) => {
    setSelectedMission(mission);
    setDetailsOpen(true);
  };

  if (loading && !data) {
    return <DashboardSkeleton />;
  }

  const activeMissions = data?.in_progress || [];
  const waitingMissions = data?.wait_pilote || [];

  return (
    <>
      <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
        <DashboardHeader user={user} />

        <div
          style={{
            display: "flex",
            flexDirection: "row",
            gap: "10px",
          }}
        >
          <ActiveMissions
            missions={activeMissions}
            onOpenDetails={handleOpenDetails}
            onDashboardRefresh={fetchDashboardData}
          />

          <PriorityAlerts
            missions={waitingMissions}
            onOpenDetails={handleOpenDetails}
            onDashboardRefresh={fetchDashboardData}
          />
        </div>

        <InterventionPlanning data={data} onOpenDetails={handleOpenDetails} />

        {rtmpUrl && <DJIBridge rtmpUrl={rtmpUrl} />}

        {/* <DJIBridge rtmpUrl={rtmpUrl} /> */}
      </div>
      {detailsOpen && (
        <MissionDetails
          mission={selectedMission}
          open={detailsOpen}
          onOpenChange={setDetailsOpen}
        />
      )}
    </>
  );
}
