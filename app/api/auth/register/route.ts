import { type NextRequest, NextResponse } from "next/server"
import { AuthService } from "@/lib/auth"

export async function POST(request: NextRequest) {
  try {
    const { email, password, name } = await request.json()

    console.log("[v0] Register attempt:", { email, name, passwordLength: password?.length })

    if (!email || !password || !name) {
      return NextResponse.json({ success: false, error: "Todos os campos são obrigatórios" }, { status: 400 })
    }

    if (password.length < 6) {
      return NextResponse.json({ success: false, error: "A senha deve ter pelo menos 6 caracteres" }, { status: 400 })
    }

    console.log("[v0] Calling AuthService.register...")
    const result = await AuthService.register(email, password, name)
    console.log("[v0] AuthService.register result:", result)

    if (result.success && result.session) {
      return NextResponse.json({
        success: true,
        token: result.session.token,
        user: result.session.user,
      })
    } else {
      console.log("[v0] Registration failed:", result.error)
      return NextResponse.json({ success: false, error: result.error }, { status: 400 })
    }
  } catch (error) {
    console.error("Register error:", error)
    return NextResponse.json({ success: false, error: "Erro interno do servidor" }, { status: 500 })
  }
}

