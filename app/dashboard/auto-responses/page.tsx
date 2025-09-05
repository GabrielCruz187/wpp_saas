"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { DashboardLayout } from "@/components/dashboard-layout"
import { ProtectedRoute } from "@/components/protected-route"
import { AutoResponseForm } from "@/components/auto-response-form"
import { db } from "@/lib/database"
import { autoResponseEngine } from "@/lib/auto-response-engine"
import { useAuth } from "@/components/auth-provider"
import { Plus, Search, Zap, MessageSquare, Settings, TestTube } from "lucide-react"
import type { AutoResponse } from "@/lib/types"

type ViewMode = "list" | "form" | "test"

export default function AutoResponsesPage() {
  const { user } = useAuth()
  const [autoResponses, setAutoResponses] = useState<AutoResponse[]>([])
  const [filteredResponses, setFilteredResponses] = useState<AutoResponse[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [loading, setLoading] = useState(true)
  const [viewMode, setViewMode] = useState<ViewMode>("list")
  const [selectedResponse, setSelectedResponse] = useState<AutoResponse | null>(null)
  const [testMessage, setTestMessage] = useState("")
  const [testResult, setTestResult] = useState<AutoResponse | null>(null)

  useEffect(() => {
    loadAutoResponses()
  }, [user])

  useEffect(() => {
    applyFilters()
  }, [searchTerm, autoResponses])

  const loadAutoResponses = async () => {
    if (!user) return

    try {
      const responsesData = await db.getAutoResponsesByUserId(user.id)
      setAutoResponses(responsesData)
    } catch (error) {
      console.error("Error loading auto-responses:", error)
    } finally {
      setLoading(false)
    }
  }

  const applyFilters = () => {
    let filtered = autoResponses

    if (searchTerm) {
      filtered = filtered.filter(
        (response) =>
          response.trigger.toLowerCase().includes(searchTerm.toLowerCase()) ||
          response.response.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    }

    setFilteredResponses(filtered)
  }

  const handleSaveResponse = async (responseData: Omit<AutoResponse, "id" | "createdAt" | "updatedAt">) => {
    try {
      if (selectedResponse) {
        // Update existing response (in a real app, you'd have an update method)
        console.log("Updating auto-response:", responseData)
      } else {
        // Create new response
        await db.createAutoResponse(responseData)
      }

      await loadAutoResponses()
      setViewMode("list")
      setSelectedResponse(null)
    } catch (error) {
      console.error("Error saving auto-response:", error)
    }
  }

  const handleToggleResponse = async (response: AutoResponse) => {
    // In a real app, you'd have an update method
    console.log("Toggling auto-response:", response.id, !response.isActive)
    // For demo, just reload
    await loadAutoResponses()
  }

  const handleTestMessage = async () => {
    if (!user || !testMessage.trim()) return

    try {
      const result = await autoResponseEngine.testAutoResponse(testMessage, user.id)
      setTestResult(result)
    } catch (error) {
      console.error("Error testing auto-response:", error)
    }
  }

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
          {viewMode === "list" && (
            <>
              {/* Header */}
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900">Respostas Automáticas</h1>
                  <p className="text-gray-600">
                    Configure mensagens automáticas inteligentes ({filteredResponses.length} ativas)
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={() => setViewMode("test")}>
                    <TestTube className="h-4 w-4 mr-2" />
                    Testar
                  </Button>
                  <Button
                    className="bg-green-600 hover:bg-green-700"
                    onClick={() => {
                      setSelectedResponse(null)
                      setViewMode("form")
                    }}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Nova Resposta
                  </Button>
                </div>
              </div>

              <Tabs defaultValue="active" className="space-y-6">
                <TabsList>
                  <TabsTrigger value="active">Ativas ({autoResponses.filter((r) => r.isActive).length})</TabsTrigger>
                  <TabsTrigger value="inactive">
                    Inativas ({autoResponses.filter((r) => !r.isActive).length})
                  </TabsTrigger>
                  <TabsTrigger value="all">Todas ({autoResponses.length})</TabsTrigger>
                </TabsList>

                {/* Search */}
                <Card>
                  <CardContent className="pt-6">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                      <Input
                        placeholder="Buscar por trigger ou mensagem..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                  </CardContent>
                </Card>

                <TabsContent value="active" className="space-y-4">
                  {filteredResponses
                    .filter((r) => r.isActive)
                    .map((response) => (
                      <ResponseCard
                        key={response.id}
                        response={response}
                        onEdit={() => {
                          setSelectedResponse(response)
                          setViewMode("form")
                        }}
                        onToggle={() => handleToggleResponse(response)}
                      />
                    ))}
                </TabsContent>

                <TabsContent value="inactive" className="space-y-4">
                  {filteredResponses
                    .filter((r) => !r.isActive)
                    .map((response) => (
                      <ResponseCard
                        key={response.id}
                        response={response}
                        onEdit={() => {
                          setSelectedResponse(response)
                          setViewMode("form")
                        }}
                        onToggle={() => handleToggleResponse(response)}
                      />
                    ))}
                </TabsContent>

                <TabsContent value="all" className="space-y-4">
                  {filteredResponses.map((response) => (
                    <ResponseCard
                      key={response.id}
                      response={response}
                      onEdit={() => {
                        setSelectedResponse(response)
                        setViewMode("form")
                      }}
                      onToggle={() => handleToggleResponse(response)}
                    />
                  ))}
                </TabsContent>
              </Tabs>

              {filteredResponses.length === 0 && (
                <Card>
                  <CardContent className="text-center py-12">
                    <Zap className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500 mb-4">
                      {searchTerm
                        ? "Nenhuma resposta automática encontrada com os critérios de busca."
                        : "Nenhuma resposta automática configurada ainda."}
                    </p>
                    <Button
                      className="bg-green-600 hover:bg-green-700"
                      onClick={() => {
                        setSelectedResponse(null)
                        setViewMode("form")
                      }}
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Criar Primeira Resposta
                    </Button>
                  </CardContent>
                </Card>
              )}
            </>
          )}

          {viewMode === "form" && (
            <AutoResponseForm
              autoResponse={selectedResponse || undefined}
              onSave={handleSaveResponse}
              onCancel={() => {
                setViewMode("list")
                setSelectedResponse(null)
              }}
            />
          )}

          {viewMode === "test" && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TestTube className="h-5 w-5" />
                  Testar Respostas Automáticas
                </CardTitle>
                <CardDescription>Digite uma mensagem para ver qual resposta automática seria acionada</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Mensagem de Teste</label>
                  <div className="flex gap-2">
                    <Input
                      placeholder="Ex: Qual é o preço do produto?"
                      value={testMessage}
                      onChange={(e) => setTestMessage(e.target.value)}
                      onKeyPress={(e) => e.key === "Enter" && handleTestMessage()}
                    />
                    <Button onClick={handleTestMessage} disabled={!testMessage.trim()}>
                      Testar
                    </Button>
                  </div>
                </div>

                {testResult && (
                  <Alert>
                    <Zap className="h-4 w-4" />
                    <AlertDescription>
                      <div className="space-y-2">
                        <p>
                          <strong>Trigger encontrado:</strong> "{testResult.trigger}"
                        </p>
                        <p>
                          <strong>Resposta que seria enviada:</strong>
                        </p>
                        <div className="bg-green-50 p-3 rounded-lg border-l-4 border-green-600">
                          {testResult.response}
                        </div>
                      </div>
                    </AlertDescription>
                  </Alert>
                )}

                {testMessage && !testResult && (
                  <Alert>
                    <AlertDescription>Nenhuma resposta automática seria acionada para esta mensagem.</AlertDescription>
                  </Alert>
                )}

                <Button variant="outline" onClick={() => setViewMode("list")}>
                  Voltar para Lista
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  )
}

function ResponseCard({
  response,
  onEdit,
  onToggle,
}: {
  response: AutoResponse
  onEdit: () => void
  onToggle: () => void
}) {
  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className={`p-2 rounded-lg ${response.isActive ? "bg-green-100 text-green-600" : "bg-gray-100 text-gray-600"}`}
            >
              <Zap className="h-4 w-4" />
            </div>
            <div>
              <CardTitle className="text-lg">Trigger: "{response.trigger}"</CardTitle>
              <CardDescription>Criado em {new Date(response.createdAt).toLocaleDateString("pt-BR")}</CardDescription>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Switch checked={response.isActive} onCheckedChange={onToggle} />
            <Badge variant={response.isActive ? "default" : "secondary"}>
              {response.isActive ? "Ativa" : "Inativa"}
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div>
            <p className="text-sm font-medium text-gray-700 mb-1">Resposta:</p>
            <div className="bg-gray-50 p-3 rounded-lg">
              <p className="text-sm text-gray-900">{response.response}</p>
            </div>
          </div>
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <MessageSquare className="h-4 w-4" />
              <span>Última atualização: {new Date(response.updatedAt).toLocaleDateString("pt-BR")}</span>
            </div>
            <Button variant="outline" size="sm" onClick={onEdit}>
              <Settings className="h-4 w-4 mr-2" />
              Editar
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
