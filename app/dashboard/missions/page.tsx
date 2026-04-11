"use client";

import { useEffect, useState } from "react";
import MissionsList from "./components/missions-list";
import MissionsHeader from "./components/missions-header";
import { useMissionsStore } from "@/lib/Stores/missions-store";
import { useDronesStore } from "@/lib/Stores/drones-store";
import { useAgentsStore } from "@/lib/Stores/agents-store";
import axios from "axios";
import { getClientSession } from "@/lib/actions/user";
import { ListSkeleton } from "@/components/ui/skeleton";
import { Icon } from "@iconify/react";
import { Button } from "@/components/ui/button";

export default function MissionsPage() {
  const { missions, setMissions, loading, setLoading, error, setError } =
    useMissionsStore();
  const { setDrones } = useDronesStore();
  const { setAgents } = useAgentsStore();

  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("scheduled_at");

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL;
      const session = await getClientSession();
      const token = session?.token;

      // Fetch Missions
      const missionsRes = await axios.get(`${API_URL}/missions/management/`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      setMissions(missionsRes.data);

      // Fetch Drones (needed for creation selector)
      const dronesRes = await axios.get(`${API_URL}/drones/list/`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      setDrones(dronesRes.data);

      // Fetch Agents (needed for creation selector)
      const agentsRes = await axios.get(`${API_URL}/accounts/manager/`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      setAgents(agentsRes.data);
    } catch (err) {
      console.error("Failed to fetch data:", err);
      setError("Failed to fetch data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (loading && missions.length === 0) {
    return (
      <div className="p-6 relative">
        <div className="flex items-center justify-between w-full h-22 animate-pulse">
          <div className="w-1/3 h-1/2 bg-accent rounded-full " />
          <div className="w-30 h-1/2 bg-primary/10 rounded-full" />
        </div>
        <ListSkeleton />
      </div>
    );
  }

  if (error && missions.length === 0) {
    return (
      <div className="p-4">
        <div className="flex flex-col h-[70vh] items-center justify-center space-y-4">
          <Icon
            icon="solar:danger-bold-duotone"
            className="inline-block text-9xl dark:text-9xl text-red-400"
          />
          <h3 className="text-xl font-semibold">Erreur de chargement </h3>
          <p className="text-muted-foreground text-center max-w-md">
            Une erreur est survenue lors du chargement des missions. Veuillez
            vérifier votre connexion ou réessayer plus tard.
          </p>
          <Button variant="default" className="mt-4" onClick={fetchData}>
            <span>Actualiser</span>
            <Icon icon="icon-park-outline:refresh" />
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4">
      <MissionsHeader onSearchChange={setSearchTerm} onSortChange={setSortBy} />
      <MissionsList searchTerm={searchTerm} sortBy={sortBy} />
    </div>
  );
}
