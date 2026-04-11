"use client";

import { useEffect, useState, useMemo } from "react";
import { Icon } from "@iconify/react";
import { useUser } from "@/components/UserProvider";
import { getClientSession } from "@/lib/actions/user";
import { RoleEnum } from "@/features/authorization/role";
import { toast } from "sonner";

type KpiCard = {
  id: string;
  title: string;
  value: number;
  icon: string;
};

export default function OverView() {
  const { user } = useUser();
  const [kpis, setKpis] = useState<KpiCard[]>([]);
  const [loading, setLoading] = useState(true);

  const API_URL = process.env.NEXT_PUBLIC_API_URL;

  const statsEndpoint = useMemo(() => {
    if (!user?.role) return null;
    if (user.role === RoleEnum.ADMIN_CENTRAL) return "central";
    if (user.role === RoleEnum.ADMIN_ENTREPRISE) return "tenant";
    return null;
  }, [user?.role]);

  useEffect(() => {
    if (!statsEndpoint || !API_URL) {
      setLoading(false);
      return;
    }

    let cancelled = false;

    const load = async () => {
      setLoading(true);
      try {
        const session = await getClientSession();
        const token = session?.token;
        if (!token) {
          setKpis([]);
          return;
        }

        const res = await fetch(`${API_URL}/stats/${statsEndpoint}/`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const data = await res.json().catch(() => ({}));

        if (!res.ok) {
          if (!cancelled) {
            toast.error(
              typeof data.detail === "string"
                ? data.detail
                : "Impossible de charger les statistiques",
            );
            setKpis([]);
          }
          return;
        }

        if (cancelled) return;

        if (statsEndpoint === "central") {
          setKpis([
            {
              id: "missions",
              title: "Missions terminées",
              value: data.completed_missions_count ?? 0,
              icon: "heroicons-outline:flag",
            },
            {
              id: "agents",
              title: "Agents opérationnels",
              value: data.available_agents_count ?? 0,
              icon: "heroicons-outline:user-group",
            },
            {
              id: "companies",
              title: "Entreprises actives",
              value: data.companies_count ?? 0,
              icon: "heroicons-outline:office-building",
            },
            {
              id: "drones",
              title: "Drones",
              value: data.drones_count ?? 0,
              icon: "lucide:drone",
            },
          ]);
        } else {
          setKpis([
            {
              id: "missions",
              title: "Missions terminées",
              value: data.completed_missions_count ?? 0,
              icon: "heroicons-outline:flag",
            },
            {
              id: "agents",
              title: "Agents",
              value: data.agents_count ?? 0,
              icon: "heroicons-outline:user-group",
            },
            {
              id: "zones",
              title: "Zones",
              value: data.zones_count ?? 0,
              icon: "lets-icons:map-light",
            },
            {
              id: "drones",
              title: "Drones",
              value: data.drones_count ?? 0,
              icon: "lucide:drone",
            },
          ]);
        }
      } catch (e) {
        console.error(e);
        if (!cancelled) {
          toast.error("Erreur lors du chargement des statistiques");
          setKpis([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [API_URL, statsEndpoint]);

  if (!statsEndpoint) {
    return null;
  }

  if (loading) {
    return (
      <div className="p-4 bg-white dark:bg-neutral-800/50 rounded-xl grid grid-cols-2 md:grid-cols-4 gap-2 animate-pulse">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="border-r last:border-0 p-4 space-y-3"
          >
            <div className="h-4 bg-muted rounded w-24" />
            <div className="h-8 bg-muted rounded w-16" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="p-4 bg-white dark:bg-neutral-800/50 rounded-xl grid grid-cols-2 md:grid-cols-4 gap-2">
      {kpis.map((item) => (
        <div
          key={item.id}
          className="last:mb-0 border-r last:border-0 border-border/60 p-4"
        >
          <div className="flex flex-col items-start justify-start space-y-3">
            <div className="flex items-center gap-1 text-foreground">
              <Icon icon={item.icon} className="text-sm" />
              <h3 className="text-sm font-medium">{item.title}</h3>
            </div>
            <p className="text-2xl font-semibold tabular-nums">{item.value}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
