import { mockUsers, mockContacts, mockMessages, mockAutoResponses, mockCampaigns, mockAnalytics } from "./mock-data"
import type { User, Contact, Message, AutoResponse, Campaign, Analytics } from "./types"

// Simulate database operations with mock data
export class MockDatabase {
  private static instance: MockDatabase
  private users: User[] = [...mockUsers]
  private contacts: Contact[] = [...mockContacts]
  private messages: Message[] = [...mockMessages]
  private autoResponses: AutoResponse[] = [...mockAutoResponses]
  private campaigns: Campaign[] = [...mockCampaigns]
  private analytics: Analytics[] = [...mockAnalytics]

  static getInstance(): MockDatabase {
    if (!MockDatabase.instance) {
      MockDatabase.instance = new MockDatabase()
    }
    return MockDatabase.instance
  }

  // User operations
  async getUsers(): Promise<User[]> {
    return this.users
  }

  async getUserById(id: string): Promise<User | null> {
    return this.users.find((user) => user.id === id) || null
  }

  async getUserByEmail(email: string): Promise<User | null> {
    return this.users.find((user) => user.email === email) || null
  }

  // Contact operations
  async getContactsByUserId(userId: string): Promise<Contact[]> {
    return this.contacts.filter((contact) => contact.userId === userId)
  }

  async getContactById(id: string): Promise<Contact | null> {
    return this.contacts.find((contact) => contact.id === id) || null
  }

  async createContact(contact: Omit<Contact, "id" | "createdAt" | "updatedAt">): Promise<Contact> {
    const newContact: Contact = {
      ...contact,
      id: Date.now().toString(),
      createdAt: new Date(),
      updatedAt: new Date(),
    }
    this.contacts.push(newContact)
    return newContact
  }

  // Message operations
  async getMessagesByContactId(contactId: string): Promise<Message[]> {
    return this.messages.filter((message) => message.contactId === contactId)
  }

  async getMessagesByUserId(userId: string): Promise<Message[]> {
    return this.messages.filter((message) => message.userId === userId)
  }

  async createMessage(message: Omit<Message, "id" | "timestamp">): Promise<Message> {
    const newMessage: Message = {
      ...message,
      id: Date.now().toString(),
      timestamp: new Date(),
    }
    this.messages.push(newMessage)
    return newMessage
  }

  // Auto response operations
  async getAutoResponsesByUserId(userId: string): Promise<AutoResponse[]> {
    return this.autoResponses.filter((response) => response.userId === userId)
  }

  async createAutoResponse(response: Omit<AutoResponse, "id" | "createdAt" | "updatedAt">): Promise<AutoResponse> {
    const newResponse: AutoResponse = {
      ...response,
      id: Date.now().toString(),
      createdAt: new Date(),
      updatedAt: new Date(),
    }
    this.autoResponses.push(newResponse)
    return newResponse
  }

  // Campaign operations
  async getCampaignsByUserId(userId: string): Promise<Campaign[]> {
    return this.campaigns.filter((campaign) => campaign.userId === userId)
  }

  async createCampaign(campaign: Omit<Campaign, "id" | "createdAt" | "updatedAt">): Promise<Campaign> {
    const newCampaign: Campaign = {
      ...campaign,
      id: Date.now().toString(),
      createdAt: new Date(),
      updatedAt: new Date(),
    }
    this.campaigns.push(newCampaign)
    return newCampaign
  }

  // Analytics operations
  async getAnalyticsByUserId(userId: string): Promise<Analytics[]> {
    return this.analytics.filter((analytic) => analytic.userId === userId)
  }
}

export const db = MockDatabase.getInstance()
