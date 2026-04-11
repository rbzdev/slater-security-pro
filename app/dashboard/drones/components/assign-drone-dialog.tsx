"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { getClientSession } from "@/lib/actions/user";
import { useCompaniesStore } from "@/lib/Stores/companies-store";
import { useDronesStore } from "@/lib/Stores/drones-store";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/loader";
import { Icon } from "@iconify/react";

interface AssignDroneDialogProps {
  drone: any;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AssignDroneDialog({
  drone,
  open,
  onOpenChange,
}: AssignDroneDialogProps) {
  const { companies, setCompanies } = useCompaniesStore();
  const { setDrones, drones } = useDronesStore(); // Might need to update drone status
  const [loading, setLoading] = useState(false);
  const [loadingCompanies, setLoadingCompanies] = useState(false);
  const [selectedTenantId, setSelectedTenantId] = useState<string>("");

  // Fetch companies if not already loaded (or refetch to be sure)
  useEffect(() => {
    const fetchCompanies = async () => {
      if (companies.length > 0) return; // Use cached if available

      setLoadingCompanies(true);
      try {
        const session = await getClientSession();
        const API_URL = process.env.NEXT_PUBLIC_API_URL;
        const response = await axios.get(`${API_URL}/tenants/list/`, {
          headers: {
            Authorization: `Bearer ${session?.token}`,
          },
        });
        setCompanies(response.data);
      } catch (error) {
        console.error("Failed to fetch companies:", error);
        toast.error("Impossible de charger la liste des entreprises");
      } finally {
        setLoadingCompanies(false);
      }
    };

    if (open) {
      fetchCompanies();
      setSelectedTenantId(""); // Reset selection
    }
  }, [open, companies.length, setCompanies]);

  const handleAssign = async () => {
    if (!drone || !selectedTenantId) return;

    setLoading(true);
    try {
      const session = await getClientSession();
      const API_URL = process.env.NEXT_PUBLIC_API_URL;

      // Payload as requested: { "tenant_id": 3 } (parse as int if possible, or send as string if ID is string)
      // Assuming store IDs are strings (UUIDs) but API might handle them.
      // If store ID is "123", parseInt works. If UUID, it fails.
      // I will send it as is, or parseInt if numeric string.
      // Since user example was "3", it implies numeric ID.

      let tenantIdPayload: string | number = selectedTenantId;
      if (!isNaN(Number(selectedTenantId))) {
        tenantIdPayload = Number(selectedTenantId);
      }

      await axios.post(
        `${API_URL}/drones/${drone.id}/affect/`,
        {
          tenant_id: tenantIdPayload,
        },
        {
          headers: {
            Authorization: `Bearer ${session?.token}`,
            "Content-Type": "application/json",
          },
        },
      );

      toast.success(`Drone ${drone.name} assigné avec succès`);

      // Close dialog
      onOpenChange(false);

      // Ideally we would update the drone list or specific drone status here
      // But we don't know the exact response structure to update state optimistically.
      // One option is to refresh the list, or just assume it worked.
    } catch (error) {
      console.error("Failed to assign drone:", error);
      toast.error("Erreur lors de l'assignation du drone");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <div className="p-2 bg-primary/10 rounded-full text-primary">
              <Icon icon="mdi:domain-plus" className="w-5 h-5" />
            </div>
            <DialogTitle>Assigner le drone</DialogTitle>
          </div>
          <DialogDescription>
            Sélectionnez une entreprise (tenant) à laquelle assigner le drone{" "}
            <span className="font-semibold text-primary">{drone?.name}</span>.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="tenant" className="text-right">
              Entreprise
            </Label>
            <div className="col-span-3">
              <Select
                value={selectedTenantId}
                onValueChange={setSelectedTenantId}
                disabled={loadingCompanies || loading}
              >
                <SelectTrigger className="w-full">
                  <SelectValue
                    placeholder={
                      loadingCompanies
                        ? "Chargement..."
                        : "Sélectionner une entreprise"
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  {companies.map((company) => (
                    <SelectItem key={company.id} value={company.id.toString()}>
                      {company.name}
                    </SelectItem> // Assuming company.id can be number or string
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={loading}
          >
            Annuler
          </Button>
          <Button
            type="button"
            onClick={handleAssign}
            disabled={loading || loadingCompanies || !selectedTenantId}
          >
            {loading && <Spinner className="mr-2 h-4 w-4 animate-spin" />}
            Assigner
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
