import { type NextRequest, NextResponse } from "next/server"
import { whatsappService } from "@/lib/whatsapp"

export async function POST(request: NextRequest) {
  try {
    const { to, message, userId } = await request.json()

    if (!to || !message || !userId) {
      return NextResponse.json(
        { success: false, error: "Parâmetros obrigatórios: to, message, userId" },
        { status: 400 },
      )
    }

    const result = await whatsappService.sendMessage(to, message, userId)

    return NextResponse.json(result)
  } catch (error) {
    console.error("[v0] Send message error:", error)
    return NextResponse.json({ success: false, error: "Erro interno do servidor" }, { status: 500 })
  }
}
