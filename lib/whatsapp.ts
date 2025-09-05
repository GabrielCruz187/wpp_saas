import { db } from "./database"
import type { Message } from "./types"
import { autoResponseEngine } from "./auto-response-engine" // Import auto-response engine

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

  // Configure WhatsApp Business API
  configure(config: WhatsAppConfig): void {
    this.config = config
    this.connected = true
    console.log("[v0] WhatsApp configured with:", { phoneNumberId: config.phoneNumberId })
  }

  // Check if WhatsApp is connected
  isConnected(): boolean {
    return this.connected && this.config !== null
  }

  // Get current configuration
  getConfig(): WhatsAppConfig | null {
    return this.config
  }

  // Send a text message (simulated)
  async sendMessage(
    to: string,
    message: string,
    userId: string,
  ): Promise<{ success: boolean; messageId?: string; error?: string }> {
    if (!this.isConnected()) {
      return { success: false, error: "WhatsApp não está configurado" }
    }

    try {
      // Simulate API call delay
      await new Promise((resolve) => setTimeout(resolve, 1000))

      // In a real implementation, this would call the WhatsApp Business API
      const messageId = `wamid.${Date.now()}_${Math.random().toString(36).substring(7)}`

      // Save message to database
      const newMessage: Omit<Message, "id" | "timestamp"> = {
        contactId: await this.getOrCreateContact(to, userId),
        userId,
        content: message,
        type: "outgoing",
        status: "sent",
      }

      await db.createMessage(newMessage)

      // Simulate message status updates
      setTimeout(() => this.updateMessageStatus(messageId, "delivered"), 2000)
      setTimeout(() => this.updateMessageStatus(messageId, "read"), 5000)

      console.log("[v0] Message sent:", { to, message, messageId })
      return { success: true, messageId }
    } catch (error) {
      console.error("[v0] Error sending message:", error)
      return { success: false, error: "Erro ao enviar mensagem" }
    }
  }

  // Send bulk messages (simulated)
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
      const result = await this.sendMessage(contact, message, userId)
      if (result.success) {
        sent++
      } else {
        failed++
      }
      // Add delay between messages to avoid rate limiting
      await new Promise((resolve) => setTimeout(resolve, 500))
    }

    return { success: true, sent, failed }
  }

  // Process incoming webhook (simulated)
  async processWebhook(payload: WhatsAppWebhookPayload, userId: string): Promise<void> {
    console.log("[v0] Processing webhook:", payload)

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
      await autoResponseEngine.processIncomingMessage(savedMessage, contact)
    }

    console.log("[v0] Incoming message processed:", { from: message.from, content: message.text.body })
  }

  // Get or create contact
  private async getOrCreateContact(phone: string, userId: string): Promise<string> {
    const contacts = await db.getContactsByUserId(userId)
    const existingContact = contacts.find((c) => c.phone === phone)

    if (existingContact) {
      return existingContact.id
    }

    // Create new contact
    const newContact = await db.createContact({
      userId,
      name: `Contato ${phone}`,
      phone,
      tags: ["novo"],
      status: "active",
    })

    return newContact.id
  }

  // Update message status
  private async updateMessageStatus(messageId: string, status: Message["status"]): Promise<void> {
    console.log("[v0] Message status updated:", { messageId, status })
    // In a real implementation, this would update the message in the database
  }

  // Simulate receiving a message (for demo purposes)
  async simulateIncomingMessage(from: string, message: string, userId: string): Promise<void> {
    const webhookPayload: WhatsAppWebhookPayload = {
      object: "whatsapp_business_account",
      entry: [
        {
          id: "entry_id",
          changes: [
            {
              value: {
                messaging_product: "whatsapp",
                metadata: {
                  display_phone_number: "15551234567",
                  phone_number_id: this.config?.phoneNumberId || "123456789",
                },
                messages: [
                  {
                    id: `wamid.${Date.now()}`,
                    from,
                    timestamp: Date.now().toString(),
                    text: { body: message },
                    type: "text",
                  },
                ],
              },
              field: "messages",
            },
          ],
        },
      ],
    }

    await this.processWebhook(webhookPayload, userId)
  }
}

// Export WhatsAppService instance
export const whatsappService = new WhatsAppService()
