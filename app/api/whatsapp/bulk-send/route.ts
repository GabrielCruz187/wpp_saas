import { type NextRequest, NextResponse } from "next/server"
import { whatsappService } from "@/lib/whatsapp"

export async function POST(request: NextRequest) {
  try {
    const { contacts, message, userId } = await request.json()

    if (!contacts || !Array.isArray(contacts) || !message || !userId) {
      return NextResponse.json(
        { success: false, error: "Parâmetros obrigatórios: contacts (array), message, userId" },
        { status: 400 },
      )
    }

    const result = await whatsappService.sendBulkMessages(contacts, message, userId)

    return NextResponse.json(result)
  } catch (error) {
    console.error("[v0] Bulk send error:", error)
    return NextResponse.json({ success: false, error: "Erro interno do servidor" }, { status: 500 })
  }
}
