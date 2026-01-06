import { useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useApp } from "@/contexts/AppContext";
import { TicketCard } from "@/components/tickets/TicketCard";
import { Ticket, TicketStatus, TicketType, TicketPriority } from "@/types/ticket";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { toast } from "sonner";
import { Link } from "react-router-dom";
import {
  Search,
  Filter,
  Plus,
  SlidersHorizontal,
  Ticket as TicketIcon,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Monitor,
  Wrench,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { formatDistanceToNow, format } from "date-fns";
import { fr } from "date-fns/locale";

const statusFilters: { value: TicketStatus | "all"; label: string }[] = [
  { value: "all", label: "Tous" },
  { value: "open", label: "Ouverts" },
  { value: "assigned", label: "Assignés" },
  { value: "in_progress", label: "En cours" },
  { value: "resolved", label: "Résolus" },
  { value: "reopened", label: "Relancés" },
];

export default function TicketsPage() {
  const { tickets, currentUser, users, setTickets, addNotification } = useApp();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<TicketStatus | "all">("all");
  const [typeFilter, setTypeFilter] = useState<TicketType | "all">("all");
  const [priorityFilter, setPriorityFilter] = useState<TicketPriority | "all">("all");
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [showDelegateModal, setShowDelegateModal] = useState(false);
  const [showReopenModal, setShowReopenModal] = useState(false);
  const [reopenReason, setReopenReason] = useState("");
  const [selectedTechnician, setSelectedTechnician] = useState("");

  // Filter tickets based on user role and filters
  let filteredTickets = [...tickets];

  // Role-based filtering
  if (currentUser?.role === "user") {
    filteredTickets = filteredTickets.filter(t => t.createdBy.id === currentUser.id);
  } else if (currentUser?.role === "technician") {
    filteredTickets = filteredTickets.filter(t => t.assignedTo?.id === currentUser.id);
  } else if (currentUser?.role === "adjoint") {
    filteredTickets = filteredTickets.filter(t => t.status === "delegated" || t.delegatedTo?.id === currentUser.id);
  }

  // Apply filters
  if (statusFilter !== "all") {
    filteredTickets = filteredTickets.filter(t => t.status === statusFilter);
  }
  if (typeFilter !== "all") {
    filteredTickets = filteredTickets.filter(t => t.type === typeFilter);
  }
  if (priorityFilter !== "all") {
    filteredTickets = filteredTickets.filter(t => t.priority === priorityFilter);
  }
  if (searchQuery) {
    const query = searchQuery.toLowerCase();
    filteredTickets = filteredTickets.filter(
      t =>
        t.title.toLowerCase().includes(query) ||
        t.description.toLowerCase().includes(query) ||
        t.id.toLowerCase().includes(query)
    );
  }

  const technicians = users.filter(u => u.role === "technician");
  const adjoint = users.find(u => u.role === "adjoint");

  const handleAssign = () => {
    if (!selectedTicket || !selectedTechnician) return;

    const technician = users.find(u => u.id === selectedTechnician);
    if (!technician) return;

    setTickets(prev =>
      prev.map(t =>
        t.id === selectedTicket.id
          ? { ...t, status: "assigned" as TicketStatus, assignedTo: technician, updatedAt: new Date() }
          : t
      )
    );

    addNotification({
      title: "Ticket assigné",
      message: `Le ticket ${selectedTicket.id} a été assigné à ${technician.name}`,
      type: "info",
      read: false,
      ticketId: selectedTicket.id,
    });

    toast.success("Ticket assigné avec succès");
    setShowAssignModal(false);
    setSelectedTicket(null);
    setSelectedTechnician("");
  };

  const handleDelegate = () => {
    if (!selectedTicket || !adjoint) return;

    setTickets(prev =>
      prev.map(t =>
        t.id === selectedTicket.id
          ? { ...t, status: "delegated" as TicketStatus, delegatedTo: adjoint, updatedAt: new Date() }
          : t
      )
    );

    addNotification({
      title: "Ticket délégué",
      message: `Le ticket ${selectedTicket.id} a été délégué à ${adjoint.name}`,
      type: "info",
      read: false,
      ticketId: selectedTicket.id,
    });

    toast.success("Ticket délégué avec succès");
    setShowDelegateModal(false);
    setSelectedTicket(null);
  };

  const handleReopen = () => {
    if (!selectedTicket || !reopenReason.trim()) {
      toast.error("Veuillez saisir un motif de relance");
      return;
    }

    setTickets(prev =>
      prev.map(t =>
        t.id === selectedTicket.id
          ? { ...t, status: "reopened" as TicketStatus, reopenReason, updatedAt: new Date() }
          : t
      )
    );

    addNotification({
      title: "Ticket relancé",
      message: `Le ticket ${selectedTicket.id} a été relancé: ${reopenReason}`,
      type: "warning",
      read: false,
      ticketId: selectedTicket.id,
    });

    toast.success("Ticket relancé avec succès");
    setShowReopenModal(false);
    setSelectedTicket(null);
    setReopenReason("");
  };

  return (
    <DashboardLayout title="Tickets" subtitle="Gérez tous vos tickets">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <div className="flex-1 flex gap-3 items-center w-full sm:w-auto">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Rechercher par ID, titre..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {currentUser?.role === "user" && (
            <Button asChild className="bg-secondary hover:bg-secondary/90">
              <Link to="/tickets/new">
                <Plus className="h-4 w-4 mr-2" />
                Nouveau ticket
              </Link>
            </Button>
          )}
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-3">
          <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as TicketStatus | "all")}>
            <SelectTrigger className="w-36">
              <SelectValue placeholder="Statut" />
            </SelectTrigger>
            <SelectContent>
              {statusFilters.map((status) => (
                <SelectItem key={status.value} value={status.value}>
                  {status.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={typeFilter} onValueChange={(v) => setTypeFilter(v as TicketType | "all")}>
            <SelectTrigger className="w-36">
              <SelectValue placeholder="Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous types</SelectItem>
              <SelectItem value="hardware">
                <div className="flex items-center gap-2">
                  <Wrench className="h-4 w-4" />
                  Matériel
                </div>
              </SelectItem>
              <SelectItem value="software">
                <div className="flex items-center gap-2">
                  <Monitor className="h-4 w-4" />
                  Applicatif
                </div>
              </SelectItem>
            </SelectContent>
          </Select>

          <Select value={priorityFilter} onValueChange={(v) => setPriorityFilter(v as TicketPriority | "all")}>
            <SelectTrigger className="w-36">
              <SelectValue placeholder="Priorité" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Toutes</SelectItem>
              <SelectItem value="low">Basse</SelectItem>
              <SelectItem value="medium">Moyenne</SelectItem>
              <SelectItem value="high">Haute</SelectItem>
              <SelectItem value="critical">Critique</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Results count */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <TicketIcon className="h-4 w-4" />
          <span>{filteredTickets.length} ticket(s) trouvé(s)</span>
        </div>

        {/* Tickets List */}
        <div className="grid gap-4">
          {filteredTickets.length > 0 ? (
            filteredTickets.map((ticket) => (
              <TicketCard
                key={ticket.id}
                ticket={ticket}
                onView={(t) => setSelectedTicket(t)}
                onAssign={(t) => {
                  setSelectedTicket(t);
                  setShowAssignModal(true);
                }}
                onDelegate={(t) => {
                  setSelectedTicket(t);
                  setShowDelegateModal(true);
                }}
                onReopen={(t) => {
                  setSelectedTicket(t);
                  setShowReopenModal(true);
                }}
              />
            ))
          ) : (
            <div className="text-center py-16 bg-card rounded-xl border border-dashed border-border">
              <TicketIcon className="h-16 w-16 mx-auto text-muted-foreground/30 mb-4" />
              <h3 className="text-lg font-semibold mb-2">Aucun ticket trouvé</h3>
              <p className="text-muted-foreground mb-4">
                Ajustez vos filtres ou créez un nouveau ticket
              </p>
              {currentUser?.role === "user" && (
                <Button asChild className="bg-secondary hover:bg-secondary/90">
                  <Link to="/tickets/new">
                    <Plus className="h-4 w-4 mr-2" />
                    Créer un ticket
                  </Link>
                </Button>
              )}
            </div>
          )}
        </div>

        {/* Assign Modal */}
        <Dialog open={showAssignModal} onOpenChange={setShowAssignModal}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Assigner le ticket</DialogTitle>
              <DialogDescription>
                Sélectionnez un technicien pour assigner le ticket {selectedTicket?.id}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Type de ticket</Label>
                <Badge variant="outline" className="text-sm">
                  {selectedTicket?.type === "hardware" ? (
                    <><Wrench className="h-3 w-3 mr-1" /> Matériel</>
                  ) : (
                    <><Monitor className="h-3 w-3 mr-1" /> Applicatif</>
                  )}
                </Badge>
              </div>
              <div className="space-y-2">
                <Label>Technicien</Label>
                <Select value={selectedTechnician} onValueChange={setSelectedTechnician}>
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner un technicien" />
                  </SelectTrigger>
                  <SelectContent>
                    {technicians
                      .filter(t => t.specialization === selectedTicket?.type)
                      .map((tech) => (
                        <SelectItem key={tech.id} value={tech.id}>
                          <div className="flex items-center gap-2">
                            <Avatar className="h-6 w-6">
                              <AvatarFallback className="text-xs">{tech.avatar}</AvatarFallback>
                            </Avatar>
                            {tech.name}
                          </div>
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setShowAssignModal(false)}>
                  Annuler
                </Button>
                <Button onClick={handleAssign} className="bg-secondary hover:bg-secondary/90">
                  Assigner
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Delegate Modal */}
        <Dialog open={showDelegateModal} onOpenChange={setShowDelegateModal}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Déléguer le ticket</DialogTitle>
              <DialogDescription>
                Le ticket {selectedTicket?.id} sera délégué à l'Adjoint DSI
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              {adjoint && (
                <div className="flex items-center gap-3 p-4 bg-muted rounded-lg">
                  <Avatar>
                    <AvatarFallback>{adjoint.avatar}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium">{adjoint.name}</p>
                    <p className="text-sm text-muted-foreground">Adjoint DSI</p>
                  </div>
                </div>
              )}
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setShowDelegateModal(false)}>
                  Annuler
                </Button>
                <Button onClick={handleDelegate} className="bg-secondary hover:bg-secondary/90">
                  Déléguer
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Reopen Modal */}
        <Dialog open={showReopenModal} onOpenChange={setShowReopenModal}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Relancer le ticket</DialogTitle>
              <DialogDescription>
                Expliquez pourquoi le ticket {selectedTicket?.id} n'est pas résolu
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="reason">Motif de relance</Label>
                <Textarea
                  id="reason"
                  placeholder="Décrivez le problème rencontré..."
                  value={reopenReason}
                  onChange={(e) => setReopenReason(e.target.value)}
                  rows={4}
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setShowReopenModal(false)}>
                  Annuler
                </Button>
                <Button onClick={handleReopen} variant="destructive">
                  Relancer le ticket
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
