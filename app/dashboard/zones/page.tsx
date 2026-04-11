"use client";

import { useEffect, useState } from "react";
import ZonesList from "./components/zones-list";
import ZonesHeader from "./components/zones-header";
import { useZonesStore } from "@/lib/Stores/zones-store";
import axios from "axios";
import { getClientSession } from "@/lib/actions/user";
import { ListSkeleton } from "@/components/ui/skeleton";
import { Icon } from "@iconify/react";
import { Button } from "@/components/ui/button";

export default function ZonesPage() {
  const { zones, setZones, loading, setLoading, error, setError } =
    useZonesStore();

  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("name");

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL;
      const session = await getClientSession();
      const token = session?.token;

      // Fetch Zones
      const zonesRes = await axios.get(`${API_URL}/zones/`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      // // DEBUG
      // console.log("Zones fetched:", zonesRes);
      const data = zonesRes.data;
      const zonesData = Array.isArray(data) ? data : data?.results || [];

      setZones(zonesData);
    } catch (err) {
      console.error("Failed to fetch zones:", err);
      setError("Failed to fetch zones");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (loading && zones.length === 0) {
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

  if (error && zones.length === 0) {
    return (
      <div className="p-4">
        <div className="flex flex-col h-[70vh] items-center justify-center space-y-4">
          <Icon
            icon="solar:danger-bold-duotone"
            className="inline-block text-9xl dark:text-9xl text-red-400"
          />
          <h3 className="text-xl font-semibold">Erreur de chargement </h3>
          <p className="text-muted-foreground text-center max-w-md">
            Une erreur est survenue lors du chargement des zones. Veuillez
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
      <ZonesHeader onSearchChange={setSearchTerm} onSortChange={setSortBy} />
      <ZonesList searchTerm={searchTerm} sortBy={sortBy} />
    </div>
  );
}
