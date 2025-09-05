import { db } from "./database"
import type { User } from "./types"

export interface AuthSession {
  user: User
  token: string
  expiresAt: Date
}

// Simulate session storage (in a real app, this would be in a database or Redis)
const sessions = new Map<string, AuthSession>()

export class AuthService {
  static async login(
    email: string,
    password: string,
  ): Promise<{ success: boolean; session?: AuthSession; error?: string }> {
    // Simulate password validation (in real app, compare hashed passwords)
    const user = await db.getUserByEmail(email)

    if (!user) {
      return { success: false, error: "Usuário não encontrado" }
    }

    // For demo purposes, accept any password for existing users
    // In production, you'd verify the hashed password
    const token = this.generateToken()
    const session: AuthSession = {
      user,
      token,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
    }

    sessions.set(token, session)
    return { success: true, session }
  }

  static async register(
    email: string,
    password: string,
    name: string,
  ): Promise<{ success: boolean; session?: AuthSession; error?: string }> {
    // Check if user already exists
    const existingUser = await db.getUserByEmail(email)
    if (existingUser) {
      return { success: false, error: "Email já está em uso" }
    }

    // Create new user (in production, hash the password)
    const newUser: User = {
      id: Date.now().toString(),
      email,
      name,
      role: "user",
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    // Add to mock database
    const users = await db.getUsers()
    users.push(newUser)

    // Create session
    const token = this.generateToken()
    const session: AuthSession = {
      user: newUser,
      token,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    }

    sessions.set(token, session)
    return { success: true, session }
  }

  static async validateSession(token: string): Promise<AuthSession | null> {
    const session = sessions.get(token)

    if (!session || session.expiresAt < new Date()) {
      if (session) {
        sessions.delete(token)
      }
      return null
    }

    return session
  }

  static async logout(token: string): Promise<void> {
    sessions.delete(token)
  }

  private static generateToken(): string {
    return Math.random().toString(36).substring(2) + Date.now().toString(36)
  }
}
