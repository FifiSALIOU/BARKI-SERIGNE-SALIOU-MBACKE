import { useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useApp } from "@/contexts/AppContext";
import { KPICard } from "@/components/dashboard/KPICard";
import { TicketCard } from "@/components/tickets/TicketCard";
import { calculateStats, getWeeklyStats, getMonthlyStats, getPriorityDistribution, getStatusDistribution, getTechnicianStats } from "@/data/mockData";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Link } from "react-router-dom";
import {
  Ticket,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Plus,
  ArrowRight,
  TrendingUp,
  Users,
  Wrench,
  Forward,
  RotateCcw,
  BarChart3,
  Settings,
  Mail,
  Shield,
  FileText,
  FolderTree,
  Layers,
} from "lucide-react";

// Components
import { WeeklyTicketsChart } from "@/components/charts/WeeklyTicketsChart";
import { MonthlyTicketsChart } from "@/components/charts/MonthlyTicketsChart";
import { DistributionChart } from "@/components/charts/DistributionChart";
import { TechnicianCard } from "@/components/team/TechnicianCard";
import { EmailManagement } from "@/components/admin/EmailManagement";

// Role-specific dashboard content
function UserDashboard() {
  const { tickets, currentUser } = useApp();
  const userTickets = tickets.filter(t => t.createdBy.id === currentUser?.id);
  const stats = calculateStats(tickets, currentUser?.id, "user");
  const recentTickets = userTickets.slice(0, 3);

  return (
    <div className="space-y-8">
      {/* Welcome */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-display font-bold text-foreground">
            Bonjour, {currentUser?.name?.split(" ")[0]} 👋
          </h2>
          <p className="text-muted-foreground">
            Voici un aperçu de vos tickets
          </p>
        </div>
        <Button asChild className="bg-secondary hover:bg-secondary/90">
          <Link to="/tickets/new">
            <Plus className="h-4 w-4 mr-2" />
            Nouveau ticket
          </Link>
        </Button>
      </div>

      {/* KPIs */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <KPICard
          title="Total de mes tickets"
          value={stats.total}
          icon={Ticket}
          iconColor="primary"
        />
        <KPICard
          title="En attente"
          value={stats.open}
          icon={Clock}
          iconColor="warning"
          change="+2 cette semaine"
          changeType="neutral"
        />
        <KPICard
          title="En cours de traitement"
          value={stats.inProgress}
          icon={TrendingUp}
          iconColor="info"
        />
        <KPICard
          title="Résolus"
          value={stats.resolved}
          icon={CheckCircle2}
          iconColor="success"
          change="+5 ce mois"
          changeType="positive"
        />
      </div>

      {/* Recent Tickets */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-display font-semibold">Tickets récents</h3>
          <Button variant="ghost" asChild>
            <Link to="/tickets" className="text-secondary">
              Voir tout
              <ArrowRight className="h-4 w-4 ml-1" />
            </Link>
          </Button>
        </div>
        <div className="grid gap-4">
          {recentTickets.length > 0 ? (
            recentTickets.map((ticket) => (
              <TicketCard key={ticket.id} ticket={ticket} />
            ))
          ) : (
            <div className="text-center py-12 bg-card rounded-xl border border-dashed border-border">
              <Ticket className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
              <p className="text-muted-foreground mb-4">
                Vous n'avez pas encore créé de ticket
              </p>
              <Button asChild className="bg-secondary hover:bg-secondary/90">
                <Link to="/tickets/new">
                  <Plus className="h-4 w-4 mr-2" />
                  Créer mon premier ticket
                </Link>
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function DSIDashboard() {
  const { tickets } = useApp();
  const stats = calculateStats(tickets);
  const pendingTickets = tickets.filter(t => t.status === "open" || t.status === "reopened");
  const recentTickets = pendingTickets.slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div>
        <h2 className="text-2xl font-display font-bold text-foreground">
          Tableau de bord DSI 🎯
        </h2>
        <p className="text-muted-foreground">
          Vue d'ensemble des tickets et de l'équipe
        </p>
      </div>

      {/* KPIs */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <KPICard
          title="Total tickets"
          value={stats.total}
          icon={Ticket}
          iconColor="primary"
        />
        <KPICard
          title="En attente d'action"
          value={stats.open}
          icon={AlertTriangle}
          iconColor="warning"
          change={stats.open > 0 ? "À traiter" : ""}
          changeType="neutral"
        />
        <KPICard
          title="Délégués"
          value={stats.delegated}
          icon={Forward}
          iconColor="info"
        />
        <KPICard
          title="Relancés"
          value={stats.reopened}
          icon={RotateCcw}
          iconColor="destructive"
          change={stats.reopened > 0 ? "Attention requise" : ""}
          changeType="negative"
        />
        <KPICard
          title="Taux de résolution"
          value={`${stats.satisfactionRate}%`}
          icon={TrendingUp}
          iconColor="success"
          change="+3% ce mois"
          changeType="positive"
        />
      </div>

      {/* Tickets Section */}
      <div className="space-y-4 mt-6">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-display font-semibold">
            Tickets en attente d'action ({pendingTickets.length})
          </h3>
          <Button variant="ghost" asChild>
            <Link to="/tickets" className="text-secondary">
              Voir tout
              <ArrowRight className="h-4 w-4 ml-1" />
            </Link>
          </Button>
        </div>
        <div className="grid gap-4">
          {recentTickets.map((ticket) => (
            <TicketCard key={ticket.id} ticket={ticket} />
          ))}
        </div>
      </div>
    </div>
  );
}

function AdjointDashboard() {
  const { tickets } = useApp();
  const delegatedTickets = tickets.filter(t => t.status === "delegated");
  const stats = calculateStats(tickets);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-display font-bold text-foreground">
          Espace Adjoint DSI 📋
        </h2>
        <p className="text-muted-foreground">
          Gestion des tickets délégués
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <KPICard
          title="Tickets délégués"
          value={delegatedTickets.length}
          icon={Forward}
          iconColor="secondary"
        />
        <KPICard
          title="À assigner"
          value={delegatedTickets.length}
          icon={Users}
          iconColor="warning"
        />
        <KPICard
          title="En cours"
          value={stats.inProgress}
          icon={Clock}
          iconColor="info"
        />
        <KPICard
          title="Résolus aujourd'hui"
          value={2}
          icon={CheckCircle2}
          iconColor="success"
        />
      </div>

      <div className="space-y-4 mt-6">
        <h3 className="text-lg font-display font-semibold">
          Tickets délégués à assigner
        </h3>
        <div className="grid gap-4">
          {delegatedTickets.length > 0 ? (
            delegatedTickets.map((ticket) => (
              <TicketCard key={ticket.id} ticket={ticket} />
            ))
          ) : (
            <div className="text-center py-12 bg-card rounded-xl border border-dashed border-border">
              <CheckCircle2 className="h-12 w-12 mx-auto text-success/50 mb-4" />
              <p className="text-muted-foreground">
                Aucun ticket délégué en attente
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function TechnicianDashboard() {
  const { tickets, currentUser } = useApp();
  const myTickets = tickets.filter(t => t.assignedTo?.id === currentUser?.id);
  const inProgress = myTickets.filter(t => t.status === "in_progress" || t.status === "assigned");
  const stats = calculateStats(tickets, currentUser?.id, "technician");

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-display font-bold text-foreground">
          Espace Technicien 🔧
        </h2>
        <p className="text-muted-foreground">
          Vos tickets assignés
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <KPICard
          title="Tickets assignés"
          value={myTickets.length}
          icon={Ticket}
          iconColor="primary"
        />
        <KPICard
          title="En cours"
          value={inProgress.length}
          icon={Wrench}
          iconColor="secondary"
        />
        <KPICard
          title="Résolus ce mois"
          value={stats.resolved}
          icon={CheckCircle2}
          iconColor="success"
          change="+12 vs mois dernier"
          changeType="positive"
        />
        <KPICard
          title="Temps moyen résolution"
          value={stats.avgResolutionTime}
          icon={Clock}
          iconColor="info"
        />
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-display font-semibold">
          Mes tickets en cours ({inProgress.length})
        </h3>
        <div className="grid gap-4">
          {inProgress.length > 0 ? (
            inProgress.map((ticket) => (
              <TicketCard key={ticket.id} ticket={ticket} />
            ))
          ) : (
            <div className="text-center py-12 bg-card rounded-xl border border-dashed border-border">
              <CheckCircle2 className="h-12 w-12 mx-auto text-success/50 mb-4" />
              <p className="text-muted-foreground">
                Aucun ticket en cours. Excellent travail !
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function AdminDashboard() {
  const { tickets, users } = useApp();
  const stats = calculateStats(tickets);
  const [activeTab, setActiveTab] = useState("overview");

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-display font-bold text-foreground">
          Administration 🛠️
        </h2>
        <p className="text-muted-foreground">
          Vue globale du système
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <KPICard
          title="Total tickets"
          value={stats.total}
          icon={Ticket}
          iconColor="primary"
        />
        <KPICard
          title="Utilisateurs"
          value={users.length}
          icon={Users}
          iconColor="info"
        />
        <KPICard
          title="Techniciens"
          value={users.filter(u => u.role === "technician").length}
          icon={Wrench}
          iconColor="secondary"
        />
        <KPICard
          title="Taux résolution"
          value={`${stats.satisfactionRate}%`}
          icon={TrendingUp}
          iconColor="success"
        />
        <KPICard
          title="Tickets ouverts"
          value={stats.open}
          icon={AlertTriangle}
          iconColor="warning"
        />
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="flex flex-wrap gap-1 h-auto p-1">
          <TabsTrigger value="overview" className="gap-2">
            <Ticket className="h-4 w-4" />
            Aperçu
          </TabsTrigger>
          <TabsTrigger value="emails" className="gap-2">
            <Mail className="h-4 w-4" />
            Emails
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <WeeklyTicketsChart data={getWeeklyStats()} />
            <MonthlyTicketsChart data={getMonthlyStats()} />
          </div>
          <div className="grid gap-6 lg:grid-cols-2 mt-6">
            <DistributionChart title="Répartition par priorité" data={getPriorityDistribution(tickets)} />
            <DistributionChart title="Répartition par statut" data={getStatusDistribution(tickets)} />
          </div>
        </TabsContent>

        <TabsContent value="emails" className="mt-6">
          <EmailManagement />
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default function DashboardPage() {
  const { currentUser } = useApp();

  const getDashboardContent = () => {
    switch (currentUser?.role) {
      case "user":
        return <UserDashboard />;
      case "dsi":
        return <DSIDashboard />;
      case "adjoint":
        return <AdjointDashboard />;
      case "technician":
        return <TechnicianDashboard />;
      case "admin":
        return <AdminDashboard />;
      default:
        return <UserDashboard />;
    }
  };

  return (
    <DashboardLayout
      title="Tableau de bord"
      subtitle={`Vue d'ensemble de votre activité`}
    >
      {getDashboardContent()}
    </DashboardLayout>
  );
}
