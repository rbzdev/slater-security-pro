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
import AddMission from "./add-mission";
import { ProtectedContent } from "@/features/authorization/ProtectedContent";

interface MissionsHeaderProps {
  onSearchChange: (search: string) => void;
  onSortChange: (sortBy: string) => void;
}

export default function MissionsHeader({
  onSearchChange,
  onSortChange,
}: MissionsHeaderProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("scheduled_at");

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
          placeholder="Rechercher une mission..."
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
              <DropdownMenuItem
                onClick={() => handleSortChange("scheduled_at")}
              >
                Date prévue
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleSortChange("name")}>
                Nom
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
        <ProtectedContent
          permission="CREATE_MISSION"
          fallback={
            ""
            // <div className="flex items-center gap-2 px-4 py-2 bg-secondary text-secondary-foreground rounded-lg text-sm font-medium border border-border/50">
            //   <Icon icon="mdi:eye-outline" className="text-lg" />
            //   Mode lecture seule
            // </div>
          }
        >
          <AddMission />
        </ProtectedContent>
      </div>
    </div>
  );
}
