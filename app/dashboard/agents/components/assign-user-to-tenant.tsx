"use client"

import { useState, useEffect } from "react";
import { toast } from "sonner";
import { getClientSession } from "@/lib/actions/user";
import { useCompaniesStore } from "@/lib/Stores/companies-store";
import { useAgentsStore } from "@/lib/Stores/agents-store";

import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Spinner } from "@/components/ui/loader";
import { Icon } from "@iconify/react";

import { Agent } from "@/lib/Stores/agents-store";

interface AssignProps {
    agent: Agent | null;
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    onAssigned?: (tenantId: string) => void;
}

export default function AssignUserToTenant({ agent, open, onOpenChange, onAssigned }: AssignProps) {
    const { companies = [] } = useCompaniesStore();
    const [selectedTenant, setSelectedTenant] = useState<string>("");
    const [isAssigning, setIsAssigning] = useState(false);
    const [companiesLoading, setCompaniesLoading] = useState(false);

    // DEBUG
    // console.log("AssignUserToTenant Dialog Opened for:", agent);


    // BASE API URL
    const API_URL = process.env.NEXT_PUBLIC_API_URL;

    // Controlled / uncontrolled open state
    const [internalOpen, setInternalOpen] = useState(false);
    const isControlled = open !== undefined;
    const currentOpen = isControlled ? open : internalOpen;
    const currentOnOpenChange = isControlled ? (onOpenChange || (() => { })) : setInternalOpen;

    const fetchCompanies = async () => {
        if (companies && companies.length > 0) return;
        setCompaniesLoading(true);
        const session = await getClientSession();
        const token = session?.token;
        try {
            const response = await fetch(`${API_URL}/tenants/list/`, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            if (response.ok) {
                const data = await response.json();
                useCompaniesStore.getState().setCompanies(data);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setCompaniesLoading(false);
        }
    };

    useEffect(() => {
        if (currentOpen) {
            fetchCompanies();
            // Initialize selectedTenant with agent's current tenant if available
            if (agent?.tenant_name && companies.length > 0) {
                const tenantId = companies.find((c: any) => c.name === agent.tenant_name)?.id.toString();
                if (tenantId) {
                    setSelectedTenant(tenantId);
                }
            }
        } else {
            // Reset when dialog closes
            setSelectedTenant("");
        }
    }, [currentOpen, agent?.tenant_name, companies]);

    const handleAssign = async () => {
        if (!selectedTenant) {
            toast.error("Sélectionnez une entreprise");
            return;
        }

        setIsAssigning(true);
        const session = await getClientSession();
        const token = session?.token;

        // Optimistic UI: get tenant name from companies store
        const tenantName = companies.find((c: any) => c.id.toString() === selectedTenant)?.name || '';

        // Update store optimistically
        if (agent?.id) {
            useAgentsStore.getState().updateAgent(agent.id, { tenant_name: tenantName });
        }

        try {
            const response = await fetch(`${API_URL}/accounts/manager/${agent?.id}/assign-tenant/`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ tenant_id: selectedTenant }),
            });

            if (!response.ok) {
                throw new Error("Échec de l'assignation");
            }

            toast.success("Agent assigné avec succès");
            onAssigned?.(selectedTenant);
            currentOnOpenChange(false);
        } catch (err) {
            console.error(err);
            toast.error("Erreur lors de l'assignation");
            // Revert optimistic update on error
            if (agent?.id) {
                useAgentsStore.getState().updateAgent(agent.id, { tenant_name: agent.tenant_name });
            }
        } finally {
            setIsAssigning(false);
        }
    };

    return (
        <Dialog open={currentOpen} onOpenChange={currentOnOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Assigner <span className="text-primary"> {agent?.first_name} {agent?.last_name} </span></DialogTitle>
                    <DialogDescription>
                        Sélectionnez l'entreprise à laquelle vous souhaitez assigner {agent?.first_name} {agent?.last_name}.
                    </DialogDescription>
                </DialogHeader>

                <div className="py-2">
                    {agent?.tenant_name && <p className="text-sm text-muted-foreground mb-2">Entreprise actuelle: <span className="font-semibold text-foreground">{agent.tenant_name}</span></p>}
                    <Select value={selectedTenant} onValueChange={(v) => setSelectedTenant(v)}>
                        <SelectTrigger>
                            <SelectValue placeholder="Choisir une entreprise" />
                        </SelectTrigger>
                        <SelectContent>
                            {companiesLoading ? (
                                <div className="p-2">Chargement...</div>
                            ) : (
                                companies.map((c: any) => (
                                    <SelectItem key={c.id} value={c.id.toString()}>
                                        {c.name}
                                    </SelectItem>
                                ))
                            )}
                        </SelectContent>
                    </Select>
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={() => currentOnOpenChange(false)} disabled={isAssigning}>
                        Annuler
                    </Button>
                    <Button onClick={handleAssign} disabled={isAssigning || !selectedTenant}>
                        {isAssigning ?
                            <>
                                <Spinner />
                                Assignation...
                            </>
                            :
                            <div className="flex items-center gap-2">
                                <Icon icon="material-symbols:assignment-add-outline-rounded" /> 
                                <span>Assigner</span>
                            </div>}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
