import { db } from "./database"
import { whatsappService } from "./whatsapp"
import type { Message, AutoResponse, Contact } from "./types"

export class AutoResponseEngine {
  private static instance: AutoResponseEngine

  static getInstance(): AutoResponseEngine {
    if (!AutoResponseEngine.instance) {
      AutoResponseEngine.instance = new AutoResponseEngine()
    }
    return AutoResponseEngine.instance
  }

  // Process incoming message and check for auto-responses
  async processIncomingMessage(message: Message, contact: Contact): Promise<void> {
    try {
      // Get all active auto-responses for the user
      const autoResponses = await db.getAutoResponsesByUserId(message.userId)
      const activeResponses = autoResponses.filter((ar) => ar.isActive)

      // Find matching responses
      const matchingResponses = this.findMatchingResponses(message.content, activeResponses)

      if (matchingResponses.length > 0) {
        // Sort by priority and take the first one
        const response = this.selectBestResponse(matchingResponses)

        // Check if we should send the response (time constraints, etc.)
        if (await this.shouldSendResponse(response, contact)) {
          await this.sendAutoResponse(response, contact, message.userId)
        }
      }
    } catch (error) {
      console.error("[v0] Auto-response processing error:", error)
    }
  }

  // Find responses that match the message content
  private findMatchingResponses(messageContent: string, autoResponses: AutoResponse[]): AutoResponse[] {
    const content = messageContent.toLowerCase()

    return autoResponses.filter((response) => {
      const trigger = response.trigger.toLowerCase()

      // Simple keyword matching - in production, you might use more sophisticated NLP
      return content.includes(trigger)
    })
  }

  // Select the best response based on priority and specificity
  private selectBestResponse(responses: AutoResponse[]): AutoResponse {
    // For now, just return the first one
    // In production, you might implement priority-based selection
    return responses[0]
  }

  // Check if we should send the response based on business rules
  private async shouldSendResponse(response: AutoResponse, contact: Contact): Promise<boolean> {
    // Check if it's within business hours (if configured)
    const now = new Date()
    const currentHour = now.getHours()
    const currentDay = now.getDay() // 0 = Sunday, 1 = Monday, etc.

    // For demo purposes, always allow responses
    // In production, you'd check schedule configuration

    // Check if we haven't sent this response recently to avoid spam
    const recentMessages = await db.getMessagesByContactId(contact.id)
    const recentAutoResponses = recentMessages
      .filter((m) => m.type === "automated" && m.content === response.response)
      .filter((m) => {
        const messageTime = new Date(m.timestamp)
        const timeDiff = now.getTime() - messageTime.getTime()
        return timeDiff < 60 * 60 * 1000 // Less than 1 hour ago
      })

    if (recentAutoResponses.length > 0) {
      console.log("[v0] Skipping auto-response - already sent recently")
      return false
    }

    return true
  }

  // Send the auto-response
  private async sendAutoResponse(response: AutoResponse, contact: Contact, userId: string): Promise<void> {
    try {
      // Personalize the message
      const personalizedMessage = this.personalizeMessage(response.response, contact)

      // Send via WhatsApp
      const result = await whatsappService.sendMessage(contact.phone, personalizedMessage, userId)

      if (result.success) {
        // Save as automated message
        await db.createMessage({
          contactId: contact.id,
          userId,
          content: personalizedMessage,
          type: "automated",
          status: "sent",
        })

        console.log("[v0] Auto-response sent:", {
          trigger: response.trigger,
          contact: contact.name,
          message: personalizedMessage,
        })
      }
    } catch (error) {
      console.error("[v0] Error sending auto-response:", error)
    }
  }

  // Personalize message with contact information
  private personalizeMessage(template: string, contact: Contact): string {
    return template
      .replace(/{nome}/g, contact.name)
      .replace(/{telefone}/g, contact.phone)
      .replace(/{email}/g, contact.email || "")
  }

  // Test auto-response matching (for preview)
  async testAutoResponse(message: string, userId: string): Promise<AutoResponse | null> {
    const autoResponses = await db.getAutoResponsesByUserId(userId)
    const activeResponses = autoResponses.filter((ar) => ar.isActive)
    const matchingResponses = this.findMatchingResponses(message, activeResponses)

    return matchingResponses.length > 0 ? this.selectBestResponse(matchingResponses) : null
  }
}

export const autoResponseEngine = AutoResponseEngine.getInstance()
