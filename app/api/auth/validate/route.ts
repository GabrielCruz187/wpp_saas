import { type NextRequest, NextResponse } from "next/server"
import { AuthService } from "@/lib/auth"

export async function POST(request: NextRequest) {
  try {
    const { token } = await request.json()

    if (!token) {
      return NextResponse.json({ success: false, error: "Token é obrigatório" }, { status: 400 })
    }

    const session = await AuthService.validateSession(token)

    if (session) {
      return NextResponse.json({
        success: true,
        user: session.user,
      })
    } else {
      return NextResponse.json({ success: false, error: "Token inválido ou expirado" }, { status: 401 })
    }
  } catch (error) {
    console.error("Validate error:", error)
    return NextResponse.json({ success: false, error: "Erro interno do servidor" }, { status: 500 })
  }
}
