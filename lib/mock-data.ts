import type { User, Contact, Message, AutoResponse, Campaign, Analytics } from "./types"

// Mock users
export const mockUsers: User[] = [
  {
    id: "1",
    email: "admin@whatsapp-saas.com",
    name: "Admin User",
    role: "admin",
    createdAt: new Date("2024-01-01"),
    updatedAt: new Date("2024-01-01"),
  },
  {
    id: "2",
    email: "user@empresa.com",
    name: "João Silva",
    role: "user",
    createdAt: new Date("2024-01-15"),
    updatedAt: new Date("2024-01-15"),
  },
]

// Mock contacts
export const mockContacts: Contact[] = [
  {
    id: "1",
    userId: "2",
    name: "Maria Santos",
    phone: "+5511999999999",
    email: "maria@email.com",
    tags: ["cliente", "vip"],
    status: "active",
    createdAt: new Date("2024-01-20"),
    updatedAt: new Date("2024-01-20"),
  },
  {
    id: "2",
    userId: "2",
    name: "Pedro Oliveira",
    phone: "+5511888888888",
    tags: ["lead", "interessado"],
    status: "active",
    createdAt: new Date("2024-01-21"),
    updatedAt: new Date("2024-01-21"),
  },
  {
    id: "3",
    userId: "2",
    name: "Ana Costa",
    phone: "+5511777777777",
    email: "ana@email.com",
    tags: ["cliente"],
    status: "active",
    createdAt: new Date("2024-01-22"),
    updatedAt: new Date("2024-01-22"),
  },
]

// Mock messages
export const mockMessages: Message[] = [
  {
    id: "1",
    contactId: "1",
    userId: "2",
    content: "Olá! Gostaria de saber mais sobre seus produtos.",
    type: "incoming",
    status: "read",
    timestamp: new Date("2024-01-20T10:00:00"),
  },
  {
    id: "2",
    contactId: "1",
    userId: "2",
    content: "Olá Maria! Obrigado pelo interesse. Temos várias opções disponíveis.",
    type: "outgoing",
    status: "delivered",
    timestamp: new Date("2024-01-20T10:05:00"),
  },
  {
    id: "3",
    contactId: "2",
    userId: "2",
    content: "Qual o preço do produto X?",
    type: "incoming",
    status: "read",
    timestamp: new Date("2024-01-21T14:30:00"),
  },
]

// Mock auto responses
export const mockAutoResponses: AutoResponse[] = [
  {
    id: "1",
    userId: "2",
    trigger: "preço",
    response: "Obrigado pela pergunta! Nossa equipe entrará em contato em breve com informações sobre preços.",
    isActive: true,
    createdAt: new Date("2024-01-15"),
    updatedAt: new Date("2024-01-15"),
  },
  {
    id: "2",
    userId: "2",
    trigger: "horário",
    response: "Nosso atendimento funciona de segunda a sexta, das 8h às 18h.",
    isActive: true,
    createdAt: new Date("2024-01-15"),
    updatedAt: new Date("2024-01-15"),
  },
]

// Mock campaigns
export const mockCampaigns: Campaign[] = [
  {
    id: "1",
    userId: "2",
    name: "Promoção Janeiro",
    message: "Aproveite nossa promoção especial de janeiro! 20% de desconto em todos os produtos.",
    targetTags: ["cliente", "vip"],
    status: "sent",
    sentAt: new Date("2024-01-25T09:00:00"),
    createdAt: new Date("2024-01-24"),
    updatedAt: new Date("2024-01-25"),
  },
]

// Mock analytics
export const mockAnalytics: Analytics[] = [
  {
    id: "1",
    userId: "2",
    date: new Date("2024-01-20"),
    messagesReceived: 15,
    messagesSent: 12,
    conversions: 3,
    responseRate: 0.8,
  },
  {
    id: "2",
    userId: "2",
    date: new Date("2024-01-21"),
    messagesReceived: 8,
    messagesSent: 10,
    conversions: 2,
    responseRate: 1.25,
  },
  {
    id: "3",
    userId: "2",
    date: new Date("2024-01-22"),
    messagesReceived: 12,
    messagesSent: 8,
    conversions: 1,
    responseRate: 0.67,
  },
]
