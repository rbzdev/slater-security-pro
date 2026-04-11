"use client";

import { Button } from "@/components/ui/button";
import { Icon } from "@iconify/react";
import { useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import AddZoneDialog from "./add-zone-dialog";
import { ProtectedContent } from "@/features/authorization/ProtectedContent";

interface ZonesHeaderProps {
  onSearchChange: (search: string) => void;
  onSortChange: (sortBy: string) => void;
}

export default function ZonesHeader({
  onSearchChange,
  onSortChange,
}: ZonesHeaderProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("name");

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchTerm(value);
    onSearchChange(value);
  };

  const handleSortChange = (sortOption: string) => {
    setSortBy(sortOption);
    onSortChange(sortOption);
  };

  return (
    <div className="flex items-start justify-between ">
      <div className="flex">
        <Input
          type="text"
          placeholder="Rechercher une zone..."
          className="mb-4 mr-4 w-80"
          value={searchTerm}
          onChange={handleSearchChange}
        />

        {/* Tri */}
        <div className="flex">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="mb-4">
                <Icon icon="mdi:filter-variant" className="" />
                Trier par
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => handleSortChange("name")}>
                Nom
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleSortChange("type")}>
                Type
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleSortChange("status")}>
                Statut
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* ACTIONS */}
      <div className="flex items-center gap-2">
        <ProtectedContent permission="EXPORT_DATA">
          <Button variant="outline" className="">
            <Icon icon="clarity:pop-out-line" className="" />
            Exporter
          </Button>
        </ProtectedContent>
        <ProtectedContent permission="MANAGE_ZONES" fallback={""}>
          <AddZoneDialog />
        </ProtectedContent>
      </div>
    </div>
  );
}
