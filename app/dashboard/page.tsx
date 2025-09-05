"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { StatsCard } from "@/components/dashboard/stats-card"
import { DashboardLayout } from "@/components/dashboard-layout"
import { ProtectedRoute } from "@/components/protected-route"
import { db } from "@/lib/database"
import { useAuth } from "@/components/auth-provider"
import { Users, MessageCircle, TrendingUp, Clock, BarChart3, Activity } from "lucide-react"
import type { Contact, Message, Analytics } from "@/lib/types"

export default function DashboardPage() {
  const { user } = useAuth()
  const [contacts, setContacts] = useState<Contact[]>([])
  const [messages, setMessages] = useState<Message[]>([])
  const [analytics, setAnalytics] = useState<Analytics[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadDashboardData = async () => {
      if (!user) return

      try {
        const [contactsData, messagesData, analyticsData] = await Promise.all([
          db.getContactsByUserId(user.id),
          db.getMessagesByUserId(user.id),
          db.getAnalyticsByUserId(user.id),
        ])

        setContacts(contactsData)
        setMessages(messagesData)
        setAnalytics(analyticsData)
      } catch (error) {
        console.error("Error loading dashboard data:", error)
      } finally {
        setLoading(false)
      }
    }

    loadDashboardData()
  }, [user])

  if (loading) {
    return (
      <ProtectedRoute>
        <DashboardLayout>
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
          </div>
        </DashboardLayout>
      </ProtectedRoute>
    )
  }

  // Calculate stats
  const totalContacts = contacts.length
  const activeContacts = contacts.filter((c) => c.status === "active").length
  const totalMessages = messages.length
  const todayMessages = messages.filter((m) => {
    const today = new Date()
    const messageDate = new Date(m.timestamp)
    return messageDate.toDateString() === today.toDateString()
  }).length

  const totalConversions = analytics.reduce((sum, a) => sum + a.conversions, 0)
  const avgResponseRate =
    analytics.length > 0
      ? ((analytics.reduce((sum, a) => sum + a.responseRate, 0) / analytics.length) * 100).toFixed(1)
      : "0"

  const recentMessages = messages
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, 5)

  return (
    <ProtectedRoute>
      <DashboardLayout>
        <div className="space-y-6">
          {/* Header */}
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
            <p className="text-gray-600">Visão geral do seu atendimento no WhatsApp</p>
          </div>

          {/* Stats Grid */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <StatsCard
              title="Total de Contatos"
              value={totalContacts}
              description={`${activeContacts} ativos`}
              icon={Users}
              trend={{ value: 12, isPositive: true }}
            />
            <StatsCard
              title="Mensagens Hoje"
              value={todayMessages}
              description={`${totalMessages} total`}
              icon={MessageCircle}
              trend={{ value: 8, isPositive: true }}
            />
            <StatsCard
              title="Taxa de Resposta"
              value={`${avgResponseRate}%`}
              description="Média mensal"
              icon={TrendingUp}
              trend={{ value: 5, isPositive: true }}
            />
            <StatsCard
              title="Conversões"
              value={totalConversions}
              description="Este mês"
              icon={BarChart3}
              trend={{ value: 15, isPositive: true }}
            />
          </div>

          {/* Charts and Recent Activity */}
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Recent Messages */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-5 w-5" />
                  Mensagens Recentes
                </CardTitle>
                <CardDescription>Últimas conversas com seus contatos</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentMessages.length > 0 ? (
                    recentMessages.map((message) => {
                      const contact = contacts.find((c) => c.id === message.contactId)
                      return (
                        <div key={message.id} className="flex items-start gap-3 p-3 rounded-lg bg-gray-50">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <p className="text-sm font-medium text-gray-900">
                                {contact?.name || "Contato desconhecido"}
                              </p>
                              <span
                                className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                                  message.type === "incoming"
                                    ? "bg-blue-100 text-blue-800"
                                    : "bg-green-100 text-green-800"
                                }`}
                              >
                                {message.type === "incoming" ? "Recebida" : "Enviada"}
                              </span>
                            </div>
                            <p className="text-sm text-gray-600 truncate">{message.content}</p>
                            <p className="text-xs text-gray-400 mt-1">
                              {new Date(message.timestamp).toLocaleString("pt-BR")}
                            </p>
                          </div>
                        </div>
                      )
                    })
                  ) : (
                    <p className="text-gray-500 text-center py-4">Nenhuma mensagem encontrada</p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Ações Rápidas
                </CardTitle>
                <CardDescription>Acesso rápido às principais funcionalidades</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-3">
                  <a
                    href="/dashboard/contacts"
                    className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
                  >
                    <Users className="h-5 w-5 text-blue-600" />
                    <div>
                      <p className="font-medium">Gerenciar Contatos</p>
                      <p className="text-sm text-gray-600">Adicionar e organizar leads</p>
                    </div>
                  </a>
                  <a
                    href="/dashboard/auto-responses"
                    className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
                  >
                    <MessageCircle className="h-5 w-5 text-green-600" />
                    <div>
                      <p className="font-medium">Respostas Automáticas</p>
                      <p className="text-sm text-gray-600">Configurar mensagens automáticas</p>
                    </div>
                  </a>
                  <a
                    href="/dashboard/campaigns"
                    className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
                  >
                    <TrendingUp className="h-5 w-5 text-purple-600" />
                    <div>
                      <p className="font-medium">Nova Campanha</p>
                      <p className="text-sm text-gray-600">Enviar mensagens em massa</p>
                    </div>
                  </a>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  )
}
