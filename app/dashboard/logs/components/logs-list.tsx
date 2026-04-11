"use client";

import { useState } from "react";
import { SystemLog } from "@/lib/Stores/logs-store";
import { highlightText } from "@/lib/highlight";
import { Icon } from "@iconify/react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/loader";
// import { format } from "date-fns";
// import { fr } from "date-fns/locale";

interface LogsListProps {
  logs: SystemLog[];
  searchTerm?: string;
  sortBy?: string;
}

export default function LogsList({
  logs,
  searchTerm = "",
  sortBy = "date_desc",
}: LogsListProps) {
  const [selectedLog, setSelectedLog] = useState<SystemLog | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  const filteredAndSortedLogs = logs
    .filter((log) => {
      if (!searchTerm) return true;
      const search = searchTerm.toLowerCase();
      return (
        log.user_email.toLowerCase().includes(search) ||
        log.action.toLowerCase().includes(search) ||
        log.resource_type.toLowerCase().includes(search) ||
        log.tenant_name.toLowerCase().includes(search)
      );
    })
    .sort((a, b) => {
      switch (sortBy) {
        case "date_asc":
          return (
            new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
          );
        case "user":
          return a.user_email.localeCompare(b.user_email);
        case "action":
          return a.action.localeCompare(b.action);
        case "date_desc":
        default:
          return (
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
          );
      }
    });

  const [loadingDetail, setLoadingDetail] = useState(false);

  const handleViewDetails = async (log: SystemLog) => {
    setSelectedLog(log);
    setIsDetailsOpen(true);
    setLoadingDetail(true);

    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL;
      const { getSession } = await import("@/lib/session");
      const { default: axios } = await import("axios");
      const session = await getSession();

      const res = await axios.get(`${API_URL}/logs/${log.id}/`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session?.token}`,
        },
      });

      setSelectedLog(res.data);
    } catch (err) {
      console.error("Failed to fetch log detail:", err);
      // We keep the current log data if update fails
    } finally {
      setLoadingDetail(false);
    }
  };

  if (logs.length === 0) {
    return (
      <div className="flex flex-col h-100 items-center justify-center border rounded-xl bg-muted/10">
        <Icon
          icon="heroicons-outline:clipboard-list"
          className="text-7xl text-muted-foreground/20 mb-4"
        />
        <p className="text-muted-foreground">Aucun log disponible.</p>
      </div>
    );
  }

  return (
    <div className="mt-4">
      <div className="overflow-x-auto border rounded-xl">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-muted/50 text-muted-foreground text-sm">
              <th className="px-4 py-3 text-left font-medium">Date</th>
              <th className="px-4 py-3 text-left font-medium">Utilisateur</th>
              <th className="px-4 py-3 text-left font-medium">Action</th>
              <th className="px-4 py-3 text-left font-medium">Ressource</th>
              <th className="px-4 py-3 text-left font-medium">Tenant</th>
              <th className="px-4 py-3 text-center font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {filteredAndSortedLogs.map((log) => (
              <tr key={log.id} className="hover:bg-primary/5 transition-colors">
                <td className="px-4 py-3 text-sm">
                  {new Date(log.created_at).toLocaleString("fr-FR", {
                    day: "2-digit",
                    month: "2-digit",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                    second: "2-digit",
                  })}
                </td>
                <td className="px-4 py-3 text-sm">
                  <div className="font-medium">
                    {highlightText(log.user_email, searchTerm)}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {log.ip_address}
                  </div>
                </td>
                <td className="px-4 py-3 text-sm">
                  <span className="px-2 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold">
                    {highlightText(log.action, searchTerm)}
                  </span>
                </td>
                <td className="px-4 py-3 text-sm">
                  <div className="font-medium">
                    {highlightText(log.resource_type, searchTerm)}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {log.resource_id}
                  </div>
                </td>
                <td className="px-4 py-3 text-sm">
                  {highlightText(log.tenant_name, searchTerm)}
                </td>
                <td className="px-4 py-3 text-center">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleViewDetails(log)}
                  >
                    <Icon icon="solar:eye-bold" className="w-4 h-4" />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Détails du Log #{selectedLog?.id}</DialogTitle>
          </DialogHeader>
          {selectedLog && (
            <div className="relative min-h-[300px]">
              {loadingDetail && (
                <div className="absolute inset-0 z-10 flex items-center justify-center bg-background/50 backdrop-blur-sm rounded-lg">
                  <Spinner size="lg" />
                </div>
              )}

              <div
                className={
                  loadingDetail ? "opacity-20 pointer-events-none" : ""
                }
              >
                <div className="space-y-4 pt-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <h4 className="text-xs font-semibold uppercase text-muted-foreground">
                        Date
                      </h4>
                      <p>
                        {new Date(selectedLog.created_at).toLocaleString(
                          "fr-FR",
                          {
                            day: "2-digit",
                            month: "2-digit",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                            second: "2-digit",
                          },
                        )}
                      </p>
                    </div>
                    <div>
                      <h4 className="text-xs font-semibold uppercase text-muted-foreground">
                        IP Address
                      </h4>
                      <p>{selectedLog.ip_address}</p>
                    </div>
                    <div>
                      <h4 className="text-xs font-semibold uppercase text-muted-foreground">
                        Action
                      </h4>
                      <p className="font-medium text-primary">
                        {selectedLog.action}
                      </p>
                    </div>
                    <div>
                      <h4 className="text-xs font-semibold uppercase text-muted-foreground">
                        Ressource
                      </h4>
                      <p>
                        {selectedLog.resource_type} ({selectedLog.resource_id})
                      </p>
                    </div>
                    <div>
                      <h4 className="text-xs font-semibold uppercase text-muted-foreground">
                        Tenant
                      </h4>
                      <p>{selectedLog.tenant_name}</p>
                    </div>
                    <div>
                      <h4 className="text-xs font-semibold uppercase text-muted-foreground">
                        User ID
                      </h4>
                      <p>{selectedLog.user}</p>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xs font-semibold uppercase text-muted-foreground mb-2">
                      Métadonnées
                    </h4>
                    <div className="p-3 rounded-lg bg-muted font-mono text-xs overflow-auto max-h-40">
                      {selectedLog.action_metadata}
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xs font-semibold uppercase text-muted-foreground mb-2">
                      Détails (JSON)
                    </h4>
                    <pre className="p-3 rounded-lg bg-black text-green-400 font-mono text-xs overflow-auto max-h-60">
                      {JSON.stringify(selectedLog.details, null, 2)}
                    </pre>
                  </div>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
