import React, { createContext, useContext, useState, ReactNode } from 'react';
import { User, Notification, Ticket, TicketCategory, TicketTypeConfig, EmailTemplate, SystemSettings, RoleConfig } from '@/types/ticket';
import { mockUsers, mockTickets, mockNotifications, mockCategories, mockTicketTypes, mockEmailTemplates, mockSystemSettings, mockRoles } from '@/data/mockData';

interface AppContextType {
  currentUser: User | null;
  setCurrentUser: (user: User | null) => void;
  tickets: Ticket[];
  setTickets: React.Dispatch<React.SetStateAction<Ticket[]>>;
  notifications: Notification[];
  setNotifications: React.Dispatch<React.SetStateAction<Notification[]>>;
  users: User[];
  setUsers: React.Dispatch<React.SetStateAction<User[]>>;
  categories: TicketCategory[];
  setCategories: React.Dispatch<React.SetStateAction<TicketCategory[]>>;
  ticketTypes: TicketTypeConfig[];
  setTicketTypes: React.Dispatch<React.SetStateAction<TicketTypeConfig[]>>;
  emailTemplates: EmailTemplate[];
  setEmailTemplates: React.Dispatch<React.SetStateAction<EmailTemplate[]>>;
  systemSettings: SystemSettings;
  setSystemSettings: React.Dispatch<React.SetStateAction<SystemSettings>>;
  roles: RoleConfig[];
  unreadNotificationsCount: number;
  markNotificationAsRead: (id: string) => void;
  markAllNotificationsAsRead: () => void;
  addNotification: (notification: Omit<Notification, 'id' | 'createdAt'>) => void;
  addUser: (user: Omit<User, 'id' | 'createdAt'>) => void;
  updateUser: (id: string, data: Partial<User>) => void;
  deleteUser: (id: string) => void;
  addCategory: (category: Omit<TicketCategory, 'id' | 'createdAt'>) => void;
  updateCategory: (id: string, data: Partial<TicketCategory>) => void;
  deleteCategory: (id: string) => void;
  addTicketType: (type: Omit<TicketTypeConfig, 'id' | 'createdAt'>) => void;
  updateTicketType: (id: string, data: Partial<TicketTypeConfig>) => void;
  deleteTicketType: (id: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [tickets, setTickets] = useState<Ticket[]>(mockTickets);
  const [notifications, setNotifications] = useState<Notification[]>(mockNotifications);
  const [users, setUsers] = useState<User[]>(mockUsers);
  const [categories, setCategories] = useState<TicketCategory[]>(mockCategories);
  const [ticketTypes, setTicketTypes] = useState<TicketTypeConfig[]>(mockTicketTypes);
  const [emailTemplates, setEmailTemplates] = useState<EmailTemplate[]>(mockEmailTemplates);
  const [systemSettings, setSystemSettings] = useState<SystemSettings>(mockSystemSettings);
  const roles = mockRoles;

  const unreadNotificationsCount = notifications.filter(n => !n.read).length;

  const markNotificationAsRead = (id: string) => {
    setNotifications(prev =>
      prev.map(n => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const markAllNotificationsAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const addNotification = (notification: Omit<Notification, 'id' | 'createdAt'>) => {
    const newNotification: Notification = {
      ...notification,
      id: Date.now().toString(),
      createdAt: new Date()
    };
    setNotifications(prev => [newNotification, ...prev]);
  };

  // User management
  const addUser = (userData: Omit<User, 'id' | 'createdAt'>) => {
    const newUser: User = {
      ...userData,
      id: Date.now().toString(),
      createdAt: new Date()
    };
    setUsers(prev => [...prev, newUser]);
  };

  const updateUser = (id: string, data: Partial<User>) => {
    setUsers(prev => prev.map(u => u.id === id ? { ...u, ...data } : u));
  };

  const deleteUser = (id: string) => {
    setUsers(prev => prev.filter(u => u.id !== id));
  };

  // Category management
  const addCategory = (categoryData: Omit<TicketCategory, 'id' | 'createdAt'>) => {
    const newCategory: TicketCategory = {
      ...categoryData,
      id: `cat-${Date.now()}`,
      createdAt: new Date()
    };
    setCategories(prev => [...prev, newCategory]);
  };

  const updateCategory = (id: string, data: Partial<TicketCategory>) => {
    setCategories(prev => prev.map(c => c.id === id ? { ...c, ...data } : c));
  };

  const deleteCategory = (id: string) => {
    setCategories(prev => prev.filter(c => c.id !== id));
  };

  // Ticket type management
  const addTicketType = (typeData: Omit<TicketTypeConfig, 'id' | 'createdAt'>) => {
    const newType: TicketTypeConfig = {
      ...typeData,
      id: `type-${Date.now()}`,
      createdAt: new Date()
    };
    setTicketTypes(prev => [...prev, newType]);
  };

  const updateTicketType = (id: string, data: Partial<TicketTypeConfig>) => {
    setTicketTypes(prev => prev.map(t => t.id === id ? { ...t, ...data } : t));
  };

  const deleteTicketType = (id: string) => {
    setTicketTypes(prev => prev.filter(t => t.id !== id));
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        setCurrentUser,
        tickets,
        setTickets,
        notifications,
        setNotifications,
        users,
        setUsers,
        categories,
        setCategories,
        ticketTypes,
        setTicketTypes,
        emailTemplates,
        setEmailTemplates,
        systemSettings,
        setSystemSettings,
        roles,
        unreadNotificationsCount,
        markNotificationAsRead,
        markAllNotificationsAsRead,
        addNotification,
        addUser,
        updateUser,
        deleteUser,
        addCategory,
        updateCategory,
        deleteCategory,
        addTicketType,
        updateTicketType,
        deleteTicketType
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
