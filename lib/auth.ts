import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"
import { db } from "./database"
import type { User } from "./types"

export interface AuthSession {
  user: User
  token: string
  expiresAt: Date
}

const JWT_SECRET = process.env.JWT_SECRET || "your-super-secret-jwt-key-change-in-production"
const JWT_EXPIRES_IN = "24h"

export class AuthService {
  static async login(
    email: string,
    password: string,
  ): Promise<{ success: boolean; session?: AuthSession; error?: string }> {
    try {
      const user = await db.getUserByEmail(email)

      if (!user) {
        return { success: false, error: "Usuário não encontrado" }
      }

      // Verify password with bcrypt
      const isValidPassword = await bcrypt.compare(password, user.passwordHash || "")

      if (!isValidPassword) {
        return { success: false, error: "Senha incorreta" }
      }

      // Generate JWT token
      const token = jwt.sign({ userId: user.id, email: user.email }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN })

      const session: AuthSession = {
        user,
        token,
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
      }

      return { success: true, session }
    } catch (error) {
      console.error("Login error:", error)
      return { success: false, error: "Erro interno do servidor" }
    }
  }

  static async register(
    email: string,
    password: string,
    name: string,
  ): Promise<{ success: boolean; session?: AuthSession; error?: string }> {
    try {
      // Check if user already exists
      const existingUser = await db.getUserByEmail(email)
      if (existingUser) {
        return { success: false, error: "Email já está em uso" }
      }

      // Hash password with bcrypt
      const saltRounds = 12
      const passwordHash = await bcrypt.hash(password, saltRounds)

      // Create new user
      const newUser = await db.createUser({
        email,
        passwordHash,
        name,
        role: "user",
      })

      // Generate JWT token
      const token = jwt.sign({ userId: newUser.id, email: newUser.email }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN })

      const session: AuthSession = {
        user: newUser,
        token,
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      }

      return { success: true, session }
    } catch (error) {
      console.error("Registration error:", error)
      return { success: false, error: "Erro ao criar conta" }
    }
  }

  static async validateSession(token: string): Promise<AuthSession | null> {
    try {
      // Verify JWT token
      const decoded = jwt.verify(token, JWT_SECRET) as { userId: string; email: string; exp: number }

      // Check if token is expired
      if (decoded.exp * 1000 < Date.now()) {
        return null
      }

      // Get user from database
      const user = await db.getUserById(decoded.userId)
      if (!user) {
        return null
      }

      return {
        user,
        token,
        expiresAt: new Date(decoded.exp * 1000),
      }
    } catch (error) {
      console.error("Token validation error:", error)
      return null
    }
  }

  static async logout(token: string): Promise<void> {
    // With JWT, we don't need to store sessions server-side
    // The token will expire naturally or can be invalidated client-side
    // In a more advanced setup, you could maintain a blacklist of tokens
  }

  static generateToken(payload: object): string {
    return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN })
  }

  static verifyToken(token: string): any {
    try {
      return jwt.verify(token, JWT_SECRET)
    } catch (error) {
      return null
    }
  }
}
