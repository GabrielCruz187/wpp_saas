"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { DashboardLayout } from "@/components/dashboard-layout"
import { ProtectedRoute } from "@/components/protected-route"
import { MetricsCard } from "@/components/analytics/metrics-card"
import { MessagesChart } from "@/components/analytics/messages-chart"
import { ConversionChart } from "@/components/analytics/conversion-chart"
import { ResponseTimeChart } from "@/components/analytics/response-time-chart"
import { TopTagsChart } from "@/components/analytics/top-tags-chart"
import { db } from "@/lib/database"
import { useAuth } from "@/components/auth-provider"
import { BarChart3, MessageCircle, Users, TrendingUp, Clock, Download, Target } from "lucide-react"
import type { Contact, Message, Analytics } from "@/lib/types"

export default function AnalyticsPage() {
  const { user } = useAuth()
  const [contacts, setContacts] = useState<Contact[]>([])
  const [messages, setMessages] = useState<Message[]>([])
  const [analytics, setAnalytics] = useState<Analytics[]>([])
  const [loading, setLoading] = useState(true)
  const [period, setPeriod] = useState("7d")

  useEffect(() => {
    loadAnalyticsData()
  }, [user, period])

  const loadAnalyticsData = async () => {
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
      console.error("Error loading analytics data:", error)
    } finally {
      setLoading(false)
    }
  }

  // Calculate metrics
  const totalContacts = contacts.length
  const activeContacts = contacts.filter((c) => c.status === "active").length
  const totalMessages = messages.length
  const totalConversions = analytics.reduce((sum, a) => sum + a.conversions, 0)
  const avgResponseRate =
    analytics.length > 0
      ? ((analytics.reduce((sum, a) => sum + a.responseRate, 0) / analytics.length) * 100).toFixed(1)
      : "0"

  // Prepare chart data
  const messagesChartData = analytics.map((a) => ({
    date: new Date(a.date).toLocaleDateString("pt-BR", { month: "short", day: "numeric" }),
    received: a.messagesReceived,
    sent: a.messagesSent,
  }))

  const conversionChartData = analytics.map((a) => ({
    date: new Date(a.date).toLocaleDateString("pt-BR", { month: "short", day: "numeric" }),
    conversions: a.conversions,
    leads: Math.floor(a.messagesReceived / 2), // Mock leads calculation
    rate: (a.conversions / Math.max(a.messagesReceived, 1)) * 100,
  }))

  const responseTimeData = Array.from({ length: 24 }, (_, i) => ({
    hour: `${i.toString().padStart(2, "0")}:00`,
    avgResponseTime: Math.floor(Math.random() * 60) + 5, // Mock data
    messageCount: Math.floor(Math.random() * 20) + 1,
  }))

  // Calculate tag distribution
  const tagCounts = new Map<string, number>()
  contacts.forEach((contact) => {
    contact.tags.forEach((tag) => {
      tagCounts.set(tag, (tagCounts.get(tag) || 0) + 1)
    })
  })

  const topTagsData = Array.from(tagCounts.entries())
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5)
    .map(([name, value], index) => ({
      name,
      value,
      color: ["#10b981", "#3b82f6", "#8b5cf6", "#f59e0b", "#ef4444"][index],
    }))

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

  return (
    <ProtectedRoute>
      <DashboardLayout>
        <div className="space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Analytics & Relatórios</h1>
              <p className="text-gray-600">Acompanhe o desempenho do seu atendimento</p>
            </div>
            <div className="flex gap-2">
              <Select value={period} onValueChange={setPeriod}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7d">7 dias</SelectItem>
                  <SelectItem value="30d">30 dias</SelectItem>
                  <SelectItem value="90d">90 dias</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline">
                <Download className="h-4 w-4 mr-2" />
                Exportar
              </Button>
            </div>
          </div>

          <Tabs defaultValue="overview" className="space-y-6">
            <TabsList>
              <TabsTrigger value="overview">Visão Geral</TabsTrigger>
              <TabsTrigger value="messages">Mensagens</TabsTrigger>
              <TabsTrigger value="conversions">Conversões</TabsTrigger>
              <TabsTrigger value="performance">Performance</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-6">
              {/* Key Metrics */}
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <MetricsCard
                  title="Total de Contatos"
                  value={totalContacts}
                  change={{ value: 12, period: "vs mês anterior" }}
                  icon={Users}
                  color="blue"
                />
                <MetricsCard
                  title="Contatos Ativos"
                  value={activeContacts}
                  change={{ value: 8, period: "vs mês anterior" }}
                  icon={Target}
                  color="green"
                />
                <MetricsCard
                  title="Total de Mensagens"
                  value={totalMessages}
                  change={{ value: 15, period: "vs mês anterior" }}
                  icon={MessageCircle}
                  color="purple"
                />
                <MetricsCard
                  title="Taxa de Resposta"
                  value={`${avgResponseRate}%`}
                  change={{ value: 5, period: "vs mês anterior" }}
                  icon={TrendingUp}
                  color="orange"
                />
              </div>

              {/* Charts Grid */}
              <div className="grid gap-6 lg:grid-cols-2">
                <MessagesChart data={messagesChartData} />
                <ConversionChart data={conversionChartData} />
              </div>

              <div className="grid gap-6 lg:grid-cols-2">
                <ResponseTimeChart data={responseTimeData} />
                <TopTagsChart data={topTagsData} />
              </div>
            </TabsContent>

            <TabsContent value="messages" className="space-y-6">
              <div className="grid gap-4 md:grid-cols-3">
                <MetricsCard
                  title="Mensagens Recebidas"
                  value={analytics.reduce((sum, a) => sum + a.messagesReceived, 0)}
                  change={{ value: 18, period: "vs período anterior" }}
                  icon={MessageCircle}
                  color="blue"
                />
                <MetricsCard
                  title="Mensagens Enviadas"
                  value={analytics.reduce((sum, a) => sum + a.messagesSent, 0)}
                  change={{ value: 12, period: "vs período anterior" }}
                  icon={MessageCircle}
                  color="green"
                />
                <MetricsCard
                  title="Tempo Médio de Resposta"
                  value="12 min"
                  change={{ value: -8, period: "vs período anterior" }}
                  icon={Clock}
                  color="purple"
                />
              </div>

              <MessagesChart data={messagesChartData} />
              <ResponseTimeChart data={responseTimeData} />
            </TabsContent>

            <TabsContent value="conversions" className="space-y-6">
              <div className="grid gap-4 md:grid-cols-3">
                <MetricsCard
                  title="Total de Conversões"
                  value={totalConversions}
                  change={{ value: 25, period: "vs período anterior" }}
                  icon={Target}
                  color="green"
                />
                <MetricsCard
                  title="Taxa de Conversão"
                  value={`${((totalConversions / Math.max(totalMessages, 1)) * 100).toFixed(1)}%`}
                  change={{ value: 3, period: "vs período anterior" }}
                  icon={TrendingUp}
                  color="blue"
                />
                <MetricsCard
                  title="Valor Médio por Conversão"
                  value="R$ 450"
                  change={{ value: 15, period: "vs período anterior" }}
                  icon={BarChart3}
                  color="purple"
                />
              </div>

              <ConversionChart data={conversionChartData} />

              <Card>
                <CardHeader>
                  <CardTitle>Funil de Conversão</CardTitle>
                  <CardDescription>Jornada do lead até a conversão</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                      <span className="font-medium">Visitantes</span>
                      <span className="text-2xl font-bold text-blue-600">1,234</span>
                    </div>
                    <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
                      <span className="font-medium">Leads</span>
                      <span className="text-2xl font-bold text-green-600">456</span>
                    </div>
                    <div className="flex items-center justify-between p-4 bg-purple-50 rounded-lg">
                      <span className="font-medium">Oportunidades</span>
                      <span className="text-2xl font-bold text-purple-600">123</span>
                    </div>
                    <div className="flex items-center justify-between p-4 bg-orange-50 rounded-lg">
                      <span className="font-medium">Conversões</span>
                      <span className="text-2xl font-bold text-orange-600">{totalConversions}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="performance" className="space-y-6">
              <div className="grid gap-4 md:grid-cols-4">
                <MetricsCard
                  title="Uptime do Sistema"
                  value="99.9%"
                  change={{ value: 0.1, period: "vs mês anterior" }}
                  icon={BarChart3}
                  color="green"
                />
                <MetricsCard
                  title="Mensagens por Minuto"
                  value="2.3"
                  change={{ value: 15, period: "vs mês anterior" }}
                  icon={MessageCircle}
                  color="blue"
                />
                <MetricsCard
                  title="Satisfação do Cliente"
                  value="4.8/5"
                  change={{ value: 5, period: "vs mês anterior" }}
                  icon={TrendingUp}
                  color="purple"
                />
                <MetricsCard
                  title="Tempo de Inatividade"
                  value="2 min"
                  change={{ value: -50, period: "vs mês anterior" }}
                  icon={Clock}
                  color="red"
                />
              </div>

              <div className="grid gap-6 lg:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle>Horários de Maior Atividade</CardTitle>
                    <CardDescription>Volume de mensagens por horário</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {[
                        { time: "09:00 - 12:00", messages: 45, percentage: 85 },
                        { time: "14:00 - 17:00", messages: 38, percentage: 72 },
                        { time: "19:00 - 22:00", messages: 22, percentage: 42 },
                        { time: "08:00 - 09:00", messages: 15, percentage: 28 },
                      ].map((slot) => (
                        <div key={slot.time} className="flex items-center gap-4">
                          <span className="text-sm font-medium w-24">{slot.time}</span>
                          <div className="flex-1 bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-green-600 h-2 rounded-full"
                              style={{ width: `${slot.percentage}%` }}
                            ></div>
                          </div>
                          <span className="text-sm text-gray-600 w-16">{slot.messages} msgs</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Status das Mensagens</CardTitle>
                    <CardDescription>Distribuição por status de entrega</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {[
                        { status: "Entregues", count: 234, color: "bg-green-600", percentage: 78 },
                        { status: "Lidas", count: 189, color: "bg-blue-600", percentage: 63 },
                        { status: "Enviadas", count: 45, color: "bg-yellow-600", percentage: 15 },
                        { status: "Falharam", count: 12, color: "bg-red-600", percentage: 4 },
                      ].map((item) => (
                        <div key={item.status} className="flex items-center gap-4">
                          <div className={`w-3 h-3 rounded-full ${item.color}`}></div>
                          <span className="text-sm font-medium flex-1">{item.status}</span>
                          <span className="text-sm text-gray-600">{item.count}</span>
                          <span className="text-sm text-gray-500 w-12">{item.percentage}%</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  )
}
