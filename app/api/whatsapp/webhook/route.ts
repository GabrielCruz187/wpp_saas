import { type NextRequest, NextResponse } from "next/server"
import { whatsappService } from "@/lib/whatsapp"

// Webhook verification (GET request)
export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const mode = searchParams.get("hub.mode")
  const token = searchParams.get("hub.verify_token")
  const challenge = searchParams.get("hub.challenge")

  // Verify the webhook
  if (mode === "subscribe") {
    const config = whatsappService.getConfig()
    if (config && token === config.webhookToken) {
      console.log("[v0] Webhook verified successfully")
      return new NextResponse(challenge)
    } else {
      console.log("[v0] Webhook verification failed")
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }
  }

  return NextResponse.json({ error: "Bad Request" }, { status: 400 })
}

// Webhook payload processing (POST request)
export async function POST(request: NextRequest) {
  try {
    const payload = await request.json()

    // Process the webhook payload
    // In a real implementation, you'd extract the user ID from the phone number or business account
    const userId = "2" // Mock user ID for demo

    await whatsappService.processWebhook(payload, userId)

    console.log("[v0] Webhook processed successfully")
    return NextResponse.json({ status: "ok" })
  } catch (error) {
    console.error("[v0] Webhook processing error:", error)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}
