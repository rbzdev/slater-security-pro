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
import AddDrone from "./add-drone";
import { ProtectedContent } from "@/features/authorization/ProtectedContent";

interface DroneHeaderProps {
  onSearchChange: (search: string) => void;
  onSortChange: (sortBy: string) => void;
}

export default function DroneHeader({
  onSearchChange,
  onSortChange,
}: DroneHeaderProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("date_created");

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
          placeholder="Rechercher une drone..."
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
                onClick={() => handleSortChange("date_created")}
              >
                Date de création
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
          permission="MANAGE_DRONES"
          fallback={
            ""
            // <div className="flex items-center gap-2 px-4 py-2 bg-secondary text-secondary-foreground rounded-lg text-sm font-medium border border-border/50">
            //   <Icon icon="mdi:eye-outline" className="text-lg" />
            //   Mode lecture seule
            // </div>
          }
        >
          <AddDrone />
        </ProtectedContent>
      </div>
    </div>
  );
}
