"use client";

import { useState } from "react";
import { useAuthorization } from "@/features/authorization/useAuthorization";
import { RoleEnum } from "@/features/authorization/role";
import { getClientSession } from "@/lib/actions/user";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { useAgentsStore } from "@/lib/Stores/agents-store";
import { highlightText } from "@/lib/highlight";

// UI Components
import { Button } from "@/components/ui/button";
import { Icon } from "@iconify/react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { AgentDetails } from "./agent-details";
import { AgentEdit } from "./agent-edit";
import AssignUserToTenant from "./assign-user-to-tenant";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/loader";

import { Agent } from "@/lib/Stores/agents-store";

interface AgentsListProps {
  agents: Agent[];
  searchTerm?: string;
  sortBy?: string;
}

export default function AgentsList({
  agents,
  searchTerm = "",
  sortBy = "date_joined",
}: AgentsListProps) {
  const { getUserRole } = useAuthorization();
  const userRole = getUserRole();
  const isAdminEntrepriseOnly = userRole === RoleEnum.ADMIN_ENTREPRISE;

  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);
  const [isDetailsDialogOpen, setIsDetailsDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isAssignDialogOpen, setIsAssignDialogOpen] = useState(false);

  const router = useRouter();
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [agentToDelete, setAgentToDelete] = useState<Agent | null>(null);

  // Filtrer et trier les agents
  const filteredAndSortedAgents = agents
    .filter((agent) => {
      if (!searchTerm) return true;
      const search = searchTerm.toLowerCase();
      return (
        agent.email.toLowerCase().includes(search) ||
        agent.first_name.toLowerCase().includes(search) ||
        agent.last_name.toLowerCase().includes(search) ||
        agent.role_name?.toLowerCase().includes(search)
      );
    })
    .sort((a, b) => {
      switch (sortBy) {
        case "name":
          return `${a.first_name} ${a.last_name}`.localeCompare(
            `${b.first_name} ${b.last_name}`,
          );
        case "email":
          return a.email.localeCompare(b.email);
        case "date_joined":
        default:
          return (
            new Date(b.date_joined).getTime() -
            new Date(a.date_joined).getTime()
          );
      }
    });

  const API_URL = process.env.NEXT_PUBLIC_API_URL;

  const handleViewAgent = (agent: Agent) => {
    setSelectedAgent(agent);
    setIsDetailsDialogOpen(true);
  };

  const handleEditAgent = (agent: Agent) => {
    setSelectedAgent(agent);
    setIsEditDialogOpen(true);
  };

  const handleAssignAgent = (agent: Agent) => {
    setSelectedAgent(agent);
    setIsAssignDialogOpen(true);
  };

  const handleDeleteClick = (agent: Agent) => {
    setAgentToDelete(agent);
    setIsDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!agentToDelete) return;
    await handleDelete(agentToDelete.id);
    setIsDeleteDialogOpen(false);
    setAgentToDelete(null);
  };

  const handleDelete = async (agentId: number) => {
    setDeletingId(agentId);
    const session = await getClientSession();
    const token = session?.token;
    try {
      const response = await fetch(`${API_URL}/accounts/manager/${agentId}/`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      if (response.ok) {
        toast.success("Agent supprimé avec succès");
        useAgentsStore.getState().removeAgent(agentId);
      } else {
        toast.error("Échec de la suppression de l'agent");
      }
    } catch (error) {
      console.error(error);
      toast.error("Erreur lors de la suppression");
    } finally {
      setDeletingId(null);
    }
  };

  if (!agents || agents.length === 0) {
    return (
      <div className="flex flex-col h-100 items-center justify-center">
        <Icon
          icon="fa7-solid:user-slash"
          className="inline-block text-7xl dark:text-9xl text-accent"
        />
        Aucun agent trouvé.
        <Button
          variant="default"
          className="mt-4"
          onClick={() => router.refresh()}
        >
          <span>Actualiser</span>
          <Icon icon="icon-park-outline:refresh" />
        </Button>
      </div>
    );
  }

  if (filteredAndSortedAgents.length === 0) {
    return (
      <div className="flex flex-col h-100 items-center justify-center mt-4">
        <Icon
          icon="fa7-solid:magnifying-glass"
          className="inline-block text-7xl dark:text-9xl text-accent"
        />
        Aucun agent ne correspond à votre recherche.
      </div>
    );
  }

  return (
    <div className="mt-4">
      <h2 className="text-xl font-semibold mb-4">Liste des Agents</h2>
      <div className="overflow-x-hidden border rounded-t-xl!">
        <table className="w-full border-collapse">
          <thead className="">
            <tr className="bg-gray-100 dark:bg-gray-100/10">
              <th className="border border-accent px-4 py-2 text-left">ID</th>
              <th className="border border-accent px-4 py-2 text-left">
                Email
              </th>
              <th className="border border-accent px-4 py-2 text-left">
                Prénom
              </th>
              <th className="border border-accent px-4 py-2 text-left">Nom</th>
              <th className="border border-accent px-4 py-2 text-left">Rôle</th>
              <th className="border border-accent px-4 py-2 text-left">
                Entreprise
              </th>
              <th className="border border-accent px-4 py-2 text-left">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {filteredAndSortedAgents.map((agent) => (
              <tr key={agent.id} className="hover:bg-primary/10 ">
                <td className="border border-accent px-4 py-2 text-sm font-mono">
                  {agent.id}
                </td>
                <td className="border border-accent px-4 py-2">
                  {highlightText(agent.email, searchTerm)}
                </td>
                <td className="border border-accent px-4 py-2">
                  {highlightText(agent.first_name, searchTerm)}
                </td>
                <td className="border border-accent px-4 py-2">
                  {highlightText(agent.last_name, searchTerm)}
                </td>
                <td className="border border-accent px-4 py-2">
                  {highlightText(agent?.role_name || "", searchTerm)}
                </td>
                <td className="border border-accent px-4 py-2">
                  {agent.tenant_name || "N/A"}
                </td>
                <td className="border-t border-accent px-4 py-2 flex justify-center ">
                  <DropdownMenu>
                    <DropdownMenuTrigger
                      asChild
                      className="hover:border data-[state=open]:bg-primary/50"
                    >
                      <Button variant="ghost" className="h-8 w-8 p-0">
                        <Icon icon="ant-design:more-outlined" className="" />
                      </Button>
                    </DropdownMenuTrigger>

                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => handleViewAgent(agent)}>
                        <Icon icon="solar:eye-bold" className="mr-2 h-4 w-4" />
                        Voir l&apos;agent
                      </DropdownMenuItem>

                      {!isAdminEntrepriseOnly && (
                        <>
                          <DropdownMenuItem
                            onClick={() => handleAssignAgent(agent)}
                          >
                            <Icon
                              icon="material-symbols:assignment-add-outline-rounded"
                              className="mr-2 h-4 w-4"
                            />
                            Assigner à une entreprise
                          </DropdownMenuItem>

                          <DropdownMenuItem
                            onClick={() => handleEditAgent(agent)}
                          >
                            <Icon
                              icon="basil:edit-outline"
                              className="mr-2 h-4 w-4"
                            />
                            Modifier Agent
                          </DropdownMenuItem>

                          <DropdownMenuItem
                            onClick={() => handleDeleteClick(agent)}
                            disabled={deletingId === agent.id}
                          >
                            <Icon
                              icon="ant-design:delete-outlined"
                              className="mr-2 h-4 w-4"
                            />
                            Supprimer
                          </DropdownMenuItem>
                        </>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Agent Details Dialog */}
      <AgentDetails
        agent={selectedAgent}
        open={isDetailsDialogOpen}
        onOpenChange={setIsDetailsDialogOpen}
      />

      <AssignUserToTenant
        agent={selectedAgent}
        open={isAssignDialogOpen}
        onOpenChange={setIsAssignDialogOpen}
      />

      {/* Agent Edit Dialog */}
      <AgentEdit
        agent={selectedAgent}
        open={isEditDialogOpen}
        onOpenChange={setIsEditDialogOpen}
      />

      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirmer la suppression</DialogTitle>
            <DialogDescription>
              Êtes-vous sûr de vouloir supprimer l'agent{" "}
              <span className="text-primary font-bold">
                {agentToDelete
                  ? `${agentToDelete.first_name} ${agentToDelete.last_name}`
                  : ""}
              </span>{" "}
              ? Cette action est irréversible.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsDeleteDialogOpen(false)}
              disabled={deletingId !== null}
            >
              Annuler
            </Button>
            <Button
              variant="destructive"
              onClick={confirmDelete}
              disabled={deletingId !== null}
            >
              {deletingId !== null ? (
                <>
                  <Spinner /> Suppression...
                </>
              ) : (
                "Supprimer"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
