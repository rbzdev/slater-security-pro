"use client";

import { Icon } from "@iconify/react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface LogsHeaderProps {
  onSearchChange: (value: string) => void;
  onSortChange: (value: string) => void;
}

export default function LogsHeader({
  onSearchChange,
  onSortChange,
}: LogsHeaderProps) {
  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pt-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Icon
            icon="heroicons-outline:clipboard-list"
            className="text-primary"
          />
          Logs Système
        </h1>
        <p className="text-muted-foreground">
          Consultez l'historique des actions effectuées sur le système.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative w-full sm:w-64">
          <Icon
            icon="heroicons-outline:search"
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            placeholder="Rechercher un log..."
            className="pl-10"
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>

        <Select defaultValue="date_desc" onValueChange={onSortChange}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="Trier par" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="date_desc">Plus récents</SelectItem>
            <SelectItem value="date_asc">Plus anciens</SelectItem>
            <SelectItem value="user">Utilisateur</SelectItem>
            <SelectItem value="action">Action</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
