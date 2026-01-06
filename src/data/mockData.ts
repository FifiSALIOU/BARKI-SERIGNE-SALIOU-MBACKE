import { Ticket, User, Notification, TicketStats } from "@/types/ticket";

// Mock Users
export const mockUsers: User[] = [
  {
    id: "1",
    name: "Jean Dupont",
    email: "jean.dupont@entreprise.com",
    role: "user",
    avatar: "JD",
    department: "Marketing"
  },
  {
    id: "2",
    name: "Marie Martin",
    email: "marie.martin@entreprise.com",
    role: "dsi",
    avatar: "MM",
    department: "DSI"
  },
  {
    id: "3",
    name: "Pierre Durand",
    email: "pierre.durand@entreprise.com",
    role: "adjoint",
    avatar: "PD",
    department: "DSI"
  },
  {
    id: "4",
    name: "Sophie Bernard",
    email: "sophie.bernard@entreprise.com",
    role: "technician",
    avatar: "SB",
    department: "Support Technique",
    specialization: "hardware"
  },
  {
    id: "5",
    name: "Lucas Moreau",
    email: "lucas.moreau@entreprise.com",
    role: "technician",
    avatar: "LM",
    department: "Support Technique",
    specialization: "software"
  },
  {
    id: "6",
    name: "Admin Système",
    email: "admin@entreprise.com",
    role: "admin",
    avatar: "AS",
    department: "Administration"
  }
];

// Mock Tickets
export const mockTickets: Ticket[] = [
  {
    id: "TKT-001",
    title: "Ordinateur ne démarre plus",
    description: "Mon ordinateur portable ne démarre plus depuis ce matin. L'écran reste noir même après plusieurs tentatives.",
    type: "hardware",
    priority: "high",
    status: "open",
    createdBy: mockUsers[0],
    createdAt: new Date("2025-01-05T09:00:00"),
    updatedAt: new Date("2025-01-05T09:00:00")
  },
  {
    id: "TKT-002",
    title: "Application SAP bloquée",
    description: "L'application SAP se bloque à chaque fois que j'essaie d'accéder au module de facturation.",
    type: "software",
    priority: "medium",
    status: "assigned",
    createdBy: mockUsers[0],
    assignedTo: mockUsers[4],
    createdAt: new Date("2025-01-04T14:30:00"),
    updatedAt: new Date("2025-01-05T10:00:00")
  },
  {
    id: "TKT-003",
    title: "Imprimante hors service",
    description: "L'imprimante de l'étage 2 n'imprime plus. Le voyant rouge clignote.",
    type: "hardware",
    priority: "low",
    status: "in_progress",
    createdBy: mockUsers[0],
    assignedTo: mockUsers[3],
    createdAt: new Date("2025-01-03T11:00:00"),
    updatedAt: new Date("2025-01-05T08:00:00")
  },
  {
    id: "TKT-004",
    title: "Mise à jour Windows échouée",
    description: "La mise à jour Windows 11 a échoué et maintenant l'ordinateur redémarre en boucle.",
    type: "software",
    priority: "high",
    status: "resolved",
    createdBy: mockUsers[0],
    assignedTo: mockUsers[4],
    resolvedBy: mockUsers[4],
    createdAt: new Date("2025-01-02T16:00:00"),
    updatedAt: new Date("2025-01-04T12:00:00"),
    resolvedAt: new Date("2025-01-04T12:00:00"),
    resolution: "Restauration système effectuée. Mise à jour appliquée manuellement avec succès."
  },
  {
    id: "TKT-005",
    title: "Clavier défectueux",
    description: "Plusieurs touches de mon clavier ne fonctionnent plus correctement.",
    type: "hardware",
    priority: "medium",
    status: "delegated",
    createdBy: mockUsers[0],
    delegatedTo: mockUsers[2],
    createdAt: new Date("2025-01-05T08:00:00"),
    updatedAt: new Date("2025-01-05T09:30:00")
  },
  {
    id: "TKT-006",
    title: "Accès VPN impossible",
    description: "Je n'arrive plus à me connecter au VPN depuis mon domicile. Message d'erreur: authentification échouée.",
    type: "software",
    priority: "high",
    status: "reopened",
    createdBy: mockUsers[0],
    assignedTo: mockUsers[4],
    createdAt: new Date("2025-01-01T10:00:00"),
    updatedAt: new Date("2025-01-05T11:00:00"),
    reopenReason: "Le problème persiste malgré la réinitialisation du mot de passe."
  }
];

// Mock Notifications
export const mockNotifications: Notification[] = [
  {
    id: "1",
    title: "Nouveau ticket créé",
    message: "Jean Dupont a créé un nouveau ticket: Ordinateur ne démarre plus",
    type: "info",
    read: false,
    createdAt: new Date("2025-01-05T09:00:00"),
    ticketId: "TKT-001"
  },
  {
    id: "2",
    title: "Ticket assigné",
    message: "Le ticket TKT-002 vous a été assigné",
    type: "info",
    read: false,
    createdAt: new Date("2025-01-05T10:00:00"),
    ticketId: "TKT-002"
  },
  {
    id: "3",
    title: "Ticket résolu",
    message: "Le ticket TKT-004 a été résolu par Lucas Moreau",
    type: "success",
    read: true,
    createdAt: new Date("2025-01-04T12:00:00"),
    ticketId: "TKT-004"
  },
  {
    id: "4",
    title: "Ticket relancé",
    message: "Jean Dupont a relancé le ticket TKT-006 avec motif",
    type: "warning",
    read: false,
    createdAt: new Date("2025-01-05T11:00:00"),
    ticketId: "TKT-006"
  }
];

// Stats Calculator
export const calculateStats = (tickets: Ticket[], userId?: string, role?: string): TicketStats => {
  const userTickets = userId && role === "user" 
    ? tickets.filter(t => t.createdBy.id === userId)
    : userId && role === "technician"
    ? tickets.filter(t => t.assignedTo?.id === userId)
    : tickets;

  return {
    total: userTickets.length,
    open: userTickets.filter(t => t.status === "open").length,
    inProgress: userTickets.filter(t => t.status === "in_progress" || t.status === "assigned").length,
    resolved: userTickets.filter(t => t.status === "resolved" || t.status === "closed").length,
    reopened: userTickets.filter(t => t.status === "reopened").length,
    delegated: userTickets.filter(t => t.status === "delegated").length,
    avgResolutionTime: "4.2h",
    satisfactionRate: 94
  };
};
