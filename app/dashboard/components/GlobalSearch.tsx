"use client";

import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";

// UI Component
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command";
import { Input } from "@/components/ui/input";

// Icons
import { Icon } from "@iconify/react";

// Stores
import { useAgentsStore } from "@/lib/Stores/agents-store";
import { useDronesStore } from "@/lib/Stores/drones-store";
import { useCompaniesStore } from "@/lib/Stores/companies-store";

// Utilities
import { highlightText } from "@/lib/highlight";

export default function GlobalSearch() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  // Get data from stores
  const { agents } = useAgentsStore();
  const { drones } = useDronesStore();
  const { companies } = useCompaniesStore();

  // Search logic
  const results = useMemo(() => {
    if (!searchTerm.trim()) {
      return { agents: [], drones: [], companies: [] };
    }

    const search = searchTerm.toLowerCase();

    const agentsResults = agents.filter(
      (agent) =>
        agent.email.toLowerCase().includes(search) ||
        agent.first_name.toLowerCase().includes(search) ||
        agent.last_name.toLowerCase().includes(search) ||
        agent.role_name?.toLowerCase().includes(search),
    );

    const dronesResults = drones.filter(
      (drone) =>
        drone.name.toLowerCase().includes(search) ||
        drone.status.toLowerCase().includes(search) ||
        (drone.serial_number &&
          drone.serial_number.toLowerCase().includes(search)),
    );

    const companiesResults = companies.filter(
      (company) =>
        company.name.toLowerCase().includes(search) ||
        company.industry.toLowerCase().includes(search) ||
        company.id.toLowerCase().includes(search),
    );

    return {
      agents: agentsResults,
      drones: dronesResults,
      companies: companiesResults,
    };
  }, [searchTerm, agents, drones, companies]);

  // Keyboard shortcuts
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "s" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((open) => !open);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  const handleSelectAgent = (agentId: number) => {
    setOpen(false);
    setSearchTerm("");
    router.push(`/dashboard/agents`);
  };

  const handleSelectDrone = (droneId: number) => {
    setOpen(false);
    setSearchTerm("");
    router.push(`/dashboard/drones`);
  };

  const handleSelectCompany = (companyId: string) => {
    setOpen(false);
    setSearchTerm("");
    router.push(`/dashboard/companies`);
  };

  const totalResults =
    results.agents.length + results.drones.length + results.companies.length;

  return (
    <div className="relative w-1/3">
      <Input
        placeholder="Faire une recherche..."
        className="pl-8 w-full"
        onClick={() => {
          setOpen(true);
        }}
      />
      <div className="absolute top-1/2 -translate-y-1/2 left-2 pointer-events-none">
        <Icon
          icon="heroicons-outline:magnifying-glass"
          className="size-5 text-muted-foreground "
        />
      </div>

      {/* ShortCuts */}
      <div className="absolute right-2 top-1/2 -translate-y-1/2 ">
        <CommandShortcut>
          <kbd className="bg-muted text-muted-foreground pointer-events-none inline-flex h-5 items-center gap-1 rounded border px-1.5 font-mono text-[10px] font-medium opacity-100 select-none">
            <span className="text-xs">⌘</span>S
          </kbd>
        </CommandShortcut>
      </div>

      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        className="backdrop-blur-2xl!"
      >
        <CommandInput
          placeholder="Faire une recherche dans slater security..."
          value={searchTerm}
          onValueChange={setSearchTerm}
        />
        <CommandList>
          {totalResults === 0 && searchTerm && (
            <CommandEmpty>Aucun résultat trouvé.</CommandEmpty>
          )}

          {!searchTerm && (
            <>
              <CommandEmpty>Commencez à taper pour rechercher...</CommandEmpty>
            </>
          )}

          {/* Agents Results */}
          {results.agents.length > 0 && (
            <>
              <CommandGroup heading={`Agents (${results.agents.length})`}>
                {results.agents.map((agent) => (
                  <CommandItem
                    key={`agent-${agent.id}`}
                    onSelect={() => handleSelectAgent(agent.id)}
                    className="cursor-pointer"
                  >
                    <Icon
                      icon="heroicons-outline:user"
                      className="mr-2 h-4 w-4"
                    />
                    <span className="flex-1">
                      {highlightText(
                        `${agent.first_name} ${agent.last_name}`,
                        searchTerm,
                      )}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {highlightText(agent.email, searchTerm)}
                    </span>
                  </CommandItem>
                ))}
              </CommandGroup>
              <CommandSeparator />
            </>
          )}

          {/* Drones Results */}
          {results.drones.length > 0 && (
            <>
              <CommandGroup heading={`Drones (${results.drones.length})`}>
                {results.drones.map((drone) => (
                  <CommandItem
                    key={`drone-${drone.id}`}
                    onSelect={() => handleSelectDrone(drone.id)}
                    className="cursor-pointer"
                  >
                    <Icon
                      icon="icon-park-twotone:drone"
                      className="mr-2 h-4 w-4"
                    />
                    <span className="flex-1">
                      {highlightText(drone.name, searchTerm)}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {drone.serial_number
                        ? highlightText(drone.serial_number, searchTerm)
                        : "-"}
                    </span>
                  </CommandItem>
                ))}
              </CommandGroup>
              <CommandSeparator />
            </>
          )}

          {/* Companies Results */}
          {results.companies.length > 0 && (
            <CommandGroup heading={`Entreprises (${results.companies.length})`}>
              {results.companies.map((company) => (
                <CommandItem
                  key={`company-${company.id}`}
                  onSelect={() => handleSelectCompany(company.id)}
                  className="cursor-pointer"
                >
                  <Icon
                    icon="heroicons-outline:building-office"
                    className="mr-2 h-4 w-4"
                  />
                  <span className="flex-1">
                    {highlightText(company.name, searchTerm)}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {highlightText(company.industry, searchTerm)}
                  </span>
                </CommandItem>
              ))}
            </CommandGroup>
          )}
        </CommandList>
      </CommandDialog>
    </div>
  );
}
