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
import AddCompanyDialog from "./add-company-dialog";
import { ProtectedContent } from "@/features/authorization/ProtectedContent";

interface Company {
  id: string;
  name: string;
  isActive: boolean;
  industry: string;
  nb_users?: number;
  created_at: Date;
  updated_at: Date;
}

interface CompaniesHeaderProps {
  companies?: Company[];
  onSearchChange: (search: string) => void;
  onSortChange: (sortBy: string) => void;
}

export default function CompaniesHeader({
  companies = [],
  onSearchChange,
  onSortChange,
}: CompaniesHeaderProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("created_at");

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
          placeholder="Rechercher une entreprise..."
          className="mb-4 mr-4 w-80"
          value={searchTerm}
          onChange={handleSearchChange}
        />

        {/* Tri */}
        <div className="flex">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="mb-4">
                <Icon icon="mdi:filter-variant" className="mr-2" />
                Trier par
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => handleSortChange("created_at")}>
                Date de création
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleSortChange("name")}>
                Nom
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleSortChange("industry")}>
                Industrie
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
          permission="MANAGE_TENANT"
          fallback={
            ""
            // <div className="flex items-center gap-2 px-4 py-2 bg-secondary text-secondary-foreground rounded-lg text-sm font-medium border border-border/50">
            //   <Icon icon="mdi:eye-outline" className="text-lg" />
            //   Mode lecture seule
            // </div>
          }
        >
          <AddCompanyDialog />
        </ProtectedContent>
      </div>
    </div>
  );
}
