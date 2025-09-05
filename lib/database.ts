import { createClient } from "@supabase/supabase-js"
import type { User, Contact, Message, AutoResponse, Campaign, Analytics } from "./types"

// Initialize Supabase client
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
const supabase = createClient(supabaseUrl, supabaseKey)

export class Database {
  private static instance: Database

  static getInstance(): Database {
    if (!Database.instance) {
      Database.instance = new Database()
    }
    return Database.instance
  }

  // User operations
  async getUsers(): Promise<User[]> {
    const { data, error } = await supabase.from("users").select("*").order("created_at", { ascending: false })

    if (error) throw error
    return data || []
  }

  async getUserById(id: string): Promise<User | null> {
    const { data, error } = await supabase.from("users").select("*").eq("id", id).single()

    if (error) return null

    return {
      id: data.id,
      email: data.email,
      passwordHash: data.password_hash, // Map password_hash to passwordHash
      name: data.name,
      role: data.role,
      createdAt: new Date(data.created_at),
      updatedAt: new Date(data.created_at), // Use created_at as fallback
    }
  }

  async getUserByEmail(email: string): Promise<User | null> {
    const { data, error } = await supabase.from("users").select("*").eq("email", email).single()

    if (error) return null

    return {
      id: data.id,
      email: data.email,
      passwordHash: data.password_hash, // Map password_hash to passwordHash
      name: data.name,
      role: data.role,
      createdAt: new Date(data.created_at),
      updatedAt: new Date(data.created_at), // Use created_at as fallback
    }
  }

  async createUser(user: Omit<User, "id" | "createdAt" | "updatedAt">): Promise<User> {
    const { data, error } = await supabase
      .from("users")
      .insert([
        {
          email: user.email,
          password_hash: user.passwordHash, // Map passwordHash to password_hash
          name: user.name,
          role: user.role,
          created_at: new Date().toISOString(),
        },
      ])
      .select()
      .single()

    if (error) throw error

    return {
      id: data.id,
      email: data.email,
      passwordHash: data.password_hash, // Map password_hash back to passwordHash
      name: data.name,
      role: data.role,
      createdAt: new Date(data.created_at),
      updatedAt: new Date(data.created_at), // Use created_at as fallback
    }
  }

  // Contact operations
  async getContactsByUserId(userId: string): Promise<Contact[]> {
    const { data, error } = await supabase
      .from("contacts")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })

    if (error) throw error
    return (data || []).map((contact) => ({
      ...contact,
      userId: contact.user_id,
      createdAt: new Date(contact.created_at),
      updatedAt: new Date(contact.created_at), // Use created_at as fallback
    }))
  }

  async getContactById(id: string): Promise<Contact | null> {
    const { data, error } = await supabase.from("contacts").select("*").eq("id", id).single()

    if (error) return null
    return {
      ...data,
      userId: data.user_id,
      createdAt: new Date(data.created_at),
      updatedAt: new Date(data.created_at), // Use created_at as fallback
    }
  }

  async createContact(contact: Omit<Contact, "id" | "createdAt" | "updatedAt">): Promise<Contact> {
    const { data, error } = await supabase
      .from("contacts")
      .insert([
        {
          user_id: contact.userId,
          name: contact.name,
          phone: contact.phone,
          email: contact.email,
          tags: contact.tags,
          status: contact.status,
          notes: contact.notes,
          created_at: new Date().toISOString(),
        },
      ])
      .select()
      .single()

    if (error) throw error
    return {
      ...data,
      userId: data.user_id,
      createdAt: new Date(data.created_at),
      updatedAt: new Date(data.created_at), // Use created_at as fallback
    }
  }

  // Message operations
  async getMessagesByContactId(contactId: string): Promise<Message[]> {
    const { data, error } = await supabase
      .from("messages")
      .select("*")
      .eq("contact_id", contactId)
      .order("created_at", { ascending: true })

    if (error) throw error
    return (data || []).map((message) => ({
      ...message,
      contactId: message.contact_id,
      timestamp: new Date(message.created_at),
    }))
  }

  async getMessagesByUserId(userId: string): Promise<Message[]> {
    const { data, error } = await supabase
      .from("messages")
      .select(`
        *,
        contacts!inner(user_id)
      `)
      .eq("contacts.user_id", userId)
      .order("created_at", { ascending: false })

    if (error) throw error
    return (data || []).map((message) => ({
      ...message,
      contactId: message.contact_id,
      type: message.direction === "inbound" ? "incoming" : "outgoing",
      timestamp: new Date(message.created_at),
    }))
  }

  async createMessage(message: Omit<Message, "id" | "timestamp">): Promise<Message> {
    const { data, error } = await supabase
      .from("messages")
      .insert([
        {
          contact_id: message.contactId,
          content: message.content,
          direction: message.type === "incoming" ? "inbound" : "outbound",
          status: message.status,
          created_at: new Date().toISOString(),
        },
      ])
      .select()
      .single()

    if (error) throw error
    return {
      ...data,
      contactId: data.contact_id,
      type: data.direction === "inbound" ? "incoming" : "outgoing",
      timestamp: new Date(data.created_at),
    }
  }

  // Auto response operations
  async getAutoResponsesByUserId(userId: string): Promise<AutoResponse[]> {
    const { data, error } = await supabase
      .from("auto_responses")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })

    if (error) throw error
    return (data || []).map((response) => ({
      ...response,
      userId: response.user_id,
      isActive: response.is_active,
      createdAt: new Date(response.created_at),
      updatedAt: new Date(response.created_at),
    }))
  }

  async createAutoResponse(response: Omit<AutoResponse, "id" | "createdAt" | "updatedAt">): Promise<AutoResponse> {
    const { data, error } = await supabase
      .from("auto_responses")
      .insert([
        {
          user_id: response.userId,
          name: response.name,
          triggers: response.triggers,
          response: response.response,
          is_active: response.isActive,
          created_at: new Date().toISOString(),
        },
      ])
      .select()
      .single()

    if (error) throw error
    return {
      ...data,
      userId: data.user_id,
      isActive: data.is_active,
      createdAt: new Date(data.created_at),
      updatedAt: new Date(data.created_at),
    }
  }

  // Campaign operations (mock for now - you can extend this)
  async getCampaignsByUserId(userId: string): Promise<Campaign[]> {
    // For now, return empty array - you can implement campaigns table later
    return []
  }

  async createCampaign(campaign: Omit<Campaign, "id" | "createdAt" | "updatedAt">): Promise<Campaign> {
    // Mock implementation - you can implement campaigns table later
    const newCampaign: Campaign = {
      ...campaign,
      id: Date.now().toString(),
      createdAt: new Date(),
      updatedAt: new Date(),
    }
    return newCampaign
  }

  // Analytics operations (calculated from real data)
  async getAnalyticsByUserId(userId: string): Promise<Analytics[]> {
    // Calculate analytics from real messages and contacts
    const contacts = await this.getContactsByUserId(userId)
    const messages = await this.getMessagesByUserId(userId)

    const analytics: Analytics = {
      id: userId,
      userId,
      totalContacts: contacts.length,
      totalMessages: messages.length,
      responseRate:
        messages.length > 0
          ? (messages.filter((m) => m.type === "outgoing").length /
              messages.filter((m) => m.type === "incoming").length) *
            100
          : 0,
      avgResponseTime: 5, // minutes - you can calculate this from real data
      conversions: Math.floor(contacts.length * 0.15), // 15% conversion rate
      period: "month",
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    return [analytics]
  }
}

export const db = Database.getInstance()
