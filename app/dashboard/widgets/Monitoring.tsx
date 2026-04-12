"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";

// UI Components
import { Tab } from "@/components/ui/tab";
import { getClientSession } from "@/lib/actions/user";
import { toast } from "sonner";

// Dynamically import ApexCharts to avoid SSR issues
const ApexChart = dynamic(() => import("react-apexcharts"), { ssr: false });

interface MonitoringProps {
  className?: string;
}

type FilterType = "Jour" | "Semaine" | "Mois";

type SurveillancePayload = {
  categories: string[];
  missions: number[];
  drones: number[];
};

const emptyPayload: SurveillancePayload = {
  categories: [],
  missions: [],
  drones: [],
};

export default function Monitoring({ className }: MonitoringProps) {
  const [filter, setFilter] = useState<FilterType>("Jour");
  const [data, setData] = useState<SurveillancePayload>(emptyPayload);
  const [loading, setLoading] = useState(true);

  const API_URL = process.env.NEXT_PUBLIC_API_URL;

  const periodParam = useMemo(() => {
    if (filter === "Jour") return "day";
    if (filter === "Semaine") return "week";
    return "month";
  }, [filter]);

  const load = useCallback(async () => {
    if (!API_URL) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const session = await getClientSession();
      const token = session?.token;
      if (!token) {
        setData(emptyPayload);
        return;
      }
      const res = await fetch(
        `${API_URL}/stats/surveillance/?period=${periodParam}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      const json = (await res
        .json()
        .catch(() => ({}))) as SurveillancePayload & {
        detail?: string;
      };
      if (!res.ok) {
        toast.error(
          typeof json.detail === "string"
            ? json.detail
            : "Impossible de charger la surveillance",
        );
        setData(emptyPayload);
        return;
      }
      setData({
        categories: Array.isArray(json.categories) ? json.categories : [],
        missions: Array.isArray(json.missions) ? json.missions : [],
        drones: Array.isArray(json.drones) ? json.drones : [],
      });
    } catch (e) {
      console.error(e);
      toast.error("Erreur lors du chargement du graphique de surveillance");
      setData(emptyPayload);
    } finally {
      setLoading(false);
    }
  }, [API_URL, periodParam]);

  useEffect(() => {
    load();
  }, [load]);

  const options = useMemo(
    () => ({
      chart: {
        type: "line" as const,
        height: 350,
        zoom: {
          enabled: true,
        },
        toolbar: {
          show: true,
        },
      },
      xaxis: {
        categories: data.categories,
      },
      yaxis: {
        title: {
          text: "Nombre",
        },
      },
      stroke: {
        curve: "smooth" as const,
      },
      markers: {
        size: 0,
      },
      tooltip: {
        shared: true,
        intersect: false,
      },
    }),
    [data.categories],
  );

  const series = useMemo(
    () => [
      {
        name: "Missions",
        data: data.missions,
      },
      {
        name: "Drones",
        data: data.drones,
      },
    ],
    [data.missions, data.drones],
  );

  return (
    <div
      className={`p-6 h-full w-full flex flex-col space-y-4 bg-white dark:bg-neutral-800/50 rounded-xl ${className}`}
    >
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold"> Surveillance </h2>

        <div className="flex space-x- border rounded-xl w-fit gap-2 p-1">
          <Tab
            text="Jour"
            selected={filter === "Jour"}
            setSelected={(text) => setFilter(text as FilterType)}
          />
          <Tab
            text="Semaine"
            selected={filter === "Semaine"}
            setSelected={(text) => setFilter(text as FilterType)}
          />
          <Tab
            text="Mois"
            selected={filter === "Mois"}
            setSelected={(text) => setFilter(text as FilterType)}
          />
        </div>
      </div>

      <div className="flex-1 min-h-[350px]">
        {loading ? (
          <div className="h-[350px] w-full animate-pulse rounded-lg bg-muted/40" />
        ) : data.categories.length === 0 ? (
          <p className="text-sm text-muted-foreground py-8 text-center">
            Aucune donnée pour cette période.
          </p>
        ) : (
          <ApexChart
            options={options}
            series={series}
            type="area"
            height={350}
          />
        )}
      </div>
    </div>
  );
}
