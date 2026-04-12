"use client";

import { useState } from "react";
import { getClientSession } from "@/lib/actions/user";
import { toast } from "sonner";
import { useCompaniesStore } from "@/lib/Stores/companies-store";

// UI Components
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Icon } from "@iconify/react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { Spinner } from "@/components/ui/loader";

interface AddCompanyDialogProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export default function AddCompanyDialog({
  open,
  onOpenChange,
}: AddCompanyDialogProps) {
  const [name, setName] = useState("");
  const [industry, setIndustry] = useState("");
  const [adress, setAdress] = useState("");

  const [loading, setLoading] = useState(false);

  const [internalOpen, setInternalOpen] = useState(false);
  const isControlled = open !== undefined;
  const currentOpen = isControlled ? open : internalOpen;
  const currentOnOpenChange = isControlled
    ? onOpenChange || (() => {})
    : setInternalOpen;

  const API_URL = process.env.NEXT_PUBLIC_API_URL;

  // const token = clientSession.;

  // DEBUG
  // console.log('Token in AddCompanyDialog:', clientSession);

  const handleCheck = () => {
    if (name === "") {
      toast.info("Le nom du site est requis");
      return false;
    }
    if (adress === "") {
      toast.info("L'adresse est requise");
      return false;
    }
    if (industry === "") {
      toast.info("Le domaine d'activité est requis");
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!handleCheck()) return;
    const session = await getClientSession();
    const token = session?.token;
    // if (!token) {
    //     alert('Session invalide');
    //     return;
    // }

    setLoading(true);

    const data = { name, address: adress, industry };

    // Optimistic update
    const tempId = `temp-${Date.now()}`;
    const optimisticCompany = {
      id: tempId,
      name,
      address: adress,
      industry,
      status: "active",
      isActive: true,
      created_at: new Date(),
      updated_at: new Date(),
    };
    useCompaniesStore.getState().addCompany(optimisticCompany as any);

    try {
      const response = await fetch(`${API_URL}/tenants/creation/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      });

      if (response.ok) {
        toast.success("Site ajouté avec succès");

        currentOnOpenChange(false);
        // reset form
        setName("");
        setAdress("");
        setIndustry("");
      } else {
        toast.error("Échec de l'ajout du site");
        useCompaniesStore.getState().removeCompany(tempId);
      }
    } catch (error) {
      console.error(error);
      toast.error("Erreur");
      useCompaniesStore.getState().removeCompany(tempId);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={currentOpen} onOpenChange={currentOnOpenChange}>
      {!isControlled && (
        <DialogTrigger asChild>
          <Button className=" bg-primary hover:bg-primary/90 text-white">
            <Icon icon="mdi:plus" className="" />
            Nouveau site
          </Button>
        </DialogTrigger>
      )}
      <DialogContent>
        <DialogHeader>
          <Icon icon="ix:zone" className="text-5xl mb-2 mx-auto" />
          <DialogTitle>Ajouter un site</DialogTitle>
          <DialogDescription>
            Remplissez ce champ pour ajouter un site.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-1">
            <Label htmlFor="name">Nom</Label>
            <Input
              id="name"
              placeholder="Ex: Divin Security"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="adress">Adresse</Label>
            <Input
              id="adress"
              placeholder="Ex: 123, Avenue du Poids Lourds, Lubumbashi"
              value={adress}
              onChange={(e) => setAdress(e.target.value)}
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="industry">Domaine d'activité</Label>
            <Input
              id="industry"
              placeholder="Ex: matriels drilling / Bassin critique sud"
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
            />
          </div>
        </div>
        <DialogFooter>
          <Button onClick={handleSubmit} disabled={loading}>
            {loading ? (
              <Spinner />
            ) : (
              <Icon icon="lucide:plus" className="text-xl" />
            )}
            {loading ? "Ajout en cours..." : "Ajouter le site"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
