"use client";

import { useState, useEffect } from "react";
import axios from "axios";
import { getSession } from "@/lib/session";
import { useLogsStore } from "@/lib/Stores/logs-store";
import LogsHeader from "./components/logs-header";
import LogsList from "./components/logs-list";
import { ListSkeleton } from "@/components/ui/skeleton";
import { Icon } from "@iconify/react";
import { Button } from "@/components/ui/button";
import { ProtectedPage } from "@/features/authorization/ProtectedPage";

export default function LogsPage() {
  const { logs, setLogs, loading, setLoading, error, setError } =
    useLogsStore();
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("date_desc");

  const fetchLogs = async () => {
    setLoading(true);
    setError(null);
    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL;
      const session = await getSession();
      const res = await axios.get(`${API_URL}/logs/`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session?.token}`,
        },
      });
      setLogs(res.data);
    } catch (err) {
      console.error("Failed to fetch logs:", err);
      setError("Failed to fetch logs");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  if (loading && logs.length === 0) {
    return (
      <div className="p-6 relative">
        <div className="flex items-center justify-between w-full h-22 animate-pulse mb-6">
          <div className="w-1/3 h-12 bg-muted rounded-lg" />
          <div className="w-64 h-12 bg-muted rounded-lg" />
        </div>
        <ListSkeleton />
      </div>
    );
  }

  if (error) {
    return (
      <div className="m-6 h-120 flex flex-col items-center justify-center border rounded-xl bg-red-50 dark:bg-red-950/20">
        <Icon icon="solar:danger-bold" className="text-7xl text-red-500 mb-4" />
        <p className="text-muted-foreground mb-4">
          Une erreur est survenue lors du chargement des logs système.
        </p>

        <Button variant="default" onClick={fetchLogs}>
          <Icon icon="icon-park-outline:refresh" className="mr-2" />
          Réessayer
        </Button>
      </div>
    );
  }

  return (
    <ProtectedPage requiredPath="/dashboard/logs">
      <div className="p-4 md:p-8 max-w-7xl mx-auto">
        <LogsHeader onSearchChange={setSearchTerm} onSortChange={setSortBy} />
        <LogsList logs={logs} searchTerm={searchTerm} sortBy={sortBy} />
      </div>
    </ProtectedPage>
  );
}
