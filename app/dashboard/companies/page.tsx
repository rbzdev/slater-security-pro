"use client";

import { useState, useEffect } from "react";
import { useCompaniesStore } from "@/lib/Stores/companies-store";
import axios from "axios";
import { getSession } from "@/lib/session";

// UI Components
import CompaniesList from "./components/company-list";
import CompaniesHeader from "./components/company-header";
import { ListSkeleton } from "@/components/ui/skeleton";
import { Icon } from "@iconify/react";
import { Button } from "@/components/ui/button";

export default function CompaniesPage() {
  const { companies, setCompanies, loading, setLoading, error, setError } =
    useCompaniesStore();
  const [fetchingCompanies, setFetchingCompanies] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("created_at");

  // // DEBUG
  // console.log("Companies in store:", companies);

  const fetchCompanies = async () => {
    setFetchingCompanies(true);
    setError(null);
    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL;
      const session = await getSession();
      const res = await axios.get(`${API_URL}/tenants/list/`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session?.token}`,
        },
      });
      setCompanies(res.data);
    } catch (err) {
      console.error("Failed to fetch companies:", err);
      setError("Failed to fetch companies");
    } finally {
      setFetchingCompanies(false);
    }
  };

  useEffect(() => {
    fetchCompanies();
  }, []);

  if (fetchingCompanies) {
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

  if (error) {
    return (
      <div className="m-6 h-120 flex flex-col items-center justify-center">
        <Icon
          icon="tabler:building-off"
          className="text-7xl text-red-500 dark:text-red-300 mb-4"
        />
        {/* <p className="text-red-600"> {error} </p> */}
        <p className="text-muted-foreground">
          {" "}
          Une erreur est survenue lors du chargement des sites.{" "}
        </p>

        <Button variant="default" className="mt-4" onClick={fetchCompanies}>
          <span>Actualiser les sites</span>
          <Icon icon="icon-park-outline:refresh" />
        </Button>
      </div>
    );
  }

  return (
    <div className="p-4">
      <CompaniesHeader
        companies={companies}
        onSearchChange={setSearchTerm}
        onSortChange={setSortBy}
      />
      <CompaniesList
        companies={companies}
        searchTerm={searchTerm}
        sortBy={sortBy}
      />
    </div>
  );
}
