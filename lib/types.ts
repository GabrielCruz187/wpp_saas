export interface User {
  id: string
  email: string
  name: string
  role: "admin" | "user"
  createdAt: Date
  updatedAt: Date
}

export interface Contact {
  id: string
  userId: string
  name: string
  phone: string
  email?: string
  tags: string[]
  status: "active" | "inactive" | "blocked"
  createdAt: Date
  updatedAt: Date
}

export interface Message {
  id: string
  contactId: string
  userId: string
  content: string
  type: "incoming" | "outgoing" | "automated"
  status: "sent" | "delivered" | "read" | "failed"
  timestamp: Date
}

export interface AutoResponse {
  id: string
  userId: string
  trigger: string
  response: string
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}

export interface Campaign {
  id: string
  userId: string
  name: string
  message: string
  targetTags: string[]
  status: "draft" | "scheduled" | "sent" | "paused"
  scheduledAt?: Date
  sentAt?: Date
  createdAt: Date
  updatedAt: Date
}

export interface Analytics {
  id: string
  userId: string
  date: Date
  messagesReceived: number
  messagesSent: number
  conversions: number
  responseRate: number
}
