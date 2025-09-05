import { db } from "./database"
import type { Message } from "./types"
import { autoResponseEngine } from "./auto-response-engine"

export interface WhatsAppConfig {
  phoneNumberId: string
  accessToken: string
  webhookToken: string
  businessAccountId: string
}

export interface WhatsAppMessage {
  id: string
  from: string
  to: string
  text: string
  timestamp: number
  type: "text" | "image" | "document"
  status: "sent" | "delivered" | "read" | "failed"
}

export interface WhatsAppWebhookPayload {
  object: string
  entry: Array<{
    id: string
    changes: Array<{
      value: {
        messaging_product: string
        metadata: {
          display_phone_number: string
          phone_number_id: string
        }
        messages?: Array<{
          id: string
          from: string
          timestamp: string
          text: {
            body: string
          }
          type: string
        }>
        statuses?: Array<{
          id: string
          status: string
          timestamp: string
          recipient_id: string
        }>
      }
      field: string
    }>
  }>
}

export class WhatsAppService {
  private static instance: WhatsAppService
  private config: WhatsAppConfig | null = null
  private connected = false

  static getInstance(): WhatsAppService {
    if (!WhatsAppService.instance) {
      WhatsAppService.instance = new WhatsAppService()
    }
    return WhatsAppService.instance
  }

  // Configure WhatsApp Business API with environment variables
  configure(): void {
    const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID
    const accessToken = process.env.WHATSAPP_ACCESS_TOKEN
    const webhookToken = process.env.WHATSAPP_VERIFY_TOKEN
    const businessAccountId = process.env.WHATSAPP_BUSINESS_ACCOUNT_ID

    if (!phoneNumberId || !accessToken || !webhookToken) {
      console.error("[WhatsApp] Missing required environment variables")
      return
    }

    this.config = {
      phoneNumberId,
      accessToken,
      webhookToken,
      businessAccountId: businessAccountId || "",
    }
    this.connected = true
    console.log("[WhatsApp] Configured successfully")
  }

  // Check if WhatsApp is connected
  isConnected(): boolean {
    return this.connected && this.config !== null
  }

  // Get current configuration
  getConfig(): WhatsAppConfig | null {
    return this.config
  }

  // Send a text message via WhatsApp Business API
  async sendMessage(
    to: string,
    message: string,
    userId: string,
  ): Promise<{ success: boolean; messageId?: string; error?: string }> {
    if (!this.isConnected() || !this.config) {
      return { success: false, error: "WhatsApp não está configurado" }
    }

    try {
      // Call WhatsApp Business API
      const response = await fetch(`https://graph.facebook.com/v18.0/${this.config.phoneNumberId}/messages`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${this.config.accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          to: to.replace(/\D/g, ""), // Remove non-digits
          type: "text",
          text: {
            body: message,
          },
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        console.error("[WhatsApp] API Error:", data)
        return {
          success: false,
          error: data.error?.message || "Erro ao enviar mensagem",
        }
      }

      const messageId = data.messages[0].id

      // Save message to database
      const contactId = await this.getOrCreateContact(to, userId)
      const newMessage: Omit<Message, "id" | "timestamp"> = {
        contactId,
        userId,
        content: message,
        type: "outgoing",
        status: "sent",
      }

      await db.createMessage(newMessage)

      console.log("[WhatsApp] Message sent successfully:", { to, messageId })
      return { success: true, messageId }
    } catch (error) {
      console.error("[WhatsApp] Error sending message:", error)
      return { success: false, error: "Erro ao enviar mensagem" }
    }
  }

  // Send bulk messages
  async sendBulkMessages(
    contacts: string[],
    message: string,
    userId: string,
  ): Promise<{ success: boolean; sent: number; failed: number }> {
    if (!this.isConnected()) {
      throw new Error("WhatsApp não está configurado")
    }

    let sent = 0
    let failed = 0

    for (const contact of contacts) {
      try {
        const result = await this.sendMessage(contact, message, userId)
        if (result.success) {
          sent++
        } else {
          failed++
        }
        // Add delay to respect rate limits (1000 messages per second max)
        await new Promise((resolve) => setTimeout(resolve, 100))
      } catch (error) {
        failed++
        console.error("[WhatsApp] Bulk send error for contact:", contact, error)
      }
    }

    return { success: true, sent, failed }
  }

  // Verify webhook token
  verifyWebhook(token: string, challenge: string): string | null {
    if (!this.config) {
      return null
    }

    if (token === this.config.webhookToken) {
      return challenge
    }

    return null
  }

  // Process incoming webhook from WhatsApp
  async processWebhook(payload: WhatsAppWebhookPayload, userId: string): Promise<void> {
    console.log("[WhatsApp] Processing webhook:", JSON.stringify(payload, null, 2))

    for (const entry of payload.entry) {
      for (const change of entry.changes) {
        if (change.value.messages) {
          for (const message of change.value.messages) {
            await this.processIncomingMessage(message, userId)
          }
        }

        if (change.value.statuses) {
          for (const status of change.value.statuses) {
            await this.updateMessageStatus(status.id, status.status as any)
          }
        }
      }
    }
  }

  // Process incoming message
  private async processIncomingMessage(message: any, userId: string): Promise<void> {
    try {
      const contactId = await this.getOrCreateContact(message.from, userId)

      const newMessage: Omit<Message, "id" | "timestamp"> = {
        contactId,
        userId,
        content: message.text.body,
        type: "incoming",
        status: "read",
      }

      const savedMessage = await db.createMessage(newMessage)
      const contact = await db.getContactById(contactId)

      if (contact) {
        // Process auto-responses
        await autoResponseEngine.processIncomingMessage(savedMessage, contact)
      }

      console.log("[WhatsApp] Incoming message processed:", {
        from: message.from,
        content: message.text.body,
      })
    } catch (error) {
      console.error("[WhatsApp] Error processing incoming message:", error)
    }
  }

  // Get or create contact
  private async getOrCreateContact(phone: string, userId: string): Promise<string> {
    const cleanPhone = phone.replace(/\D/g, "") // Remove non-digits
    const contacts = await db.getContactsByUserId(userId)
    const existingContact = contacts.find((c) => c.phone.replace(/\D/g, "") === cleanPhone)

    if (existingContact) {
      return existingContact.id
    }

    // Create new contact
    const newContact = await db.createContact({
      userId,
      name: `Contato ${cleanPhone}`,
      phone: cleanPhone,
      tags: ["novo"],
      status: "active",
    })

    return newContact.id
  }

  // Update message status
  private async updateMessageStatus(messageId: string, status: Message["status"]): Promise<void> {
    console.log("[WhatsApp] Message status updated:", { messageId, status })
    // In a real implementation, you would update the message status in the database
    // This requires storing the WhatsApp message ID when creating messages
  }

  // Initialize service with environment variables
  init(): void {
    this.configure()
  }
}

// Export WhatsAppService instance and initialize
export const whatsappService = WhatsAppService.getInstance()
whatsappService.init()

