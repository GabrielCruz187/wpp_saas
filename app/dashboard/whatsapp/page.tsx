"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { DashboardLayout } from "@/components/dashboard-layout"
import { ProtectedRoute } from "@/components/protected-route"
import { whatsappService } from "@/lib/whatsapp"
import { useAuth } from "@/components/auth-provider"
import { Settings, Send, CheckCircle, XCircle, Smartphone, Zap, Users } from "lucide-react"

export default function WhatsAppPage() {
  const { user } = useAuth()
  const [config, setConfig] = useState({
    phoneNumberId: "",
    accessToken: "",
    webhookToken: "",
    businessAccountId: "",
  })
  const [isConnected, setIsConnected] = useState(false)
  const [loading, setLoading] = useState(false)
  const [testMessage, setTestMessage] = useState({
    phone: "",
    message: "",
  })
  const [simulateMessage, setSimulateMessage] = useState({
    from: "",
    message: "",
  })

  useEffect(() => {
    // Check current connection status
    setIsConnected(whatsappService.isConnected())
    const currentConfig = whatsappService.getConfig()
    if (currentConfig) {
      setConfig(currentConfig)
    }
  }, [])

  const handleConnect = async () => {
    setLoading(true)
    try {
      // Simulate API validation
      await new Promise((resolve) => setTimeout(resolve, 2000))

      whatsappService.configure(config)
      setIsConnected(true)

      console.log("[v0] WhatsApp connected successfully")
    } catch (error) {
      console.error("[v0] Connection failed:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleSendTestMessage = async () => {
    if (!user) return

    setLoading(true)
    try {
      const result = await whatsappService.sendMessage(testMessage.phone, testMessage.message, user.id)

      if (result.success) {
        setTestMessage({ phone: "", message: "" })
        console.log("[v0] Test message sent successfully")
      }
    } catch (error) {
      console.error("[v0] Failed to send test message:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleSimulateIncoming = async () => {
    if (!user) return

    try {
      await whatsappService.simulateIncomingMessage(simulateMessage.from, simulateMessage.message, user.id)

      setSimulateMessage({ from: "", message: "" })
      console.log("[v0] Incoming message simulated")
    } catch (error) {
      console.error("[v0] Failed to simulate message:", error)
    }
  }

  return (
    <ProtectedRoute>
      <DashboardLayout>
        <div className="space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Integração WhatsApp</h1>
              <p className="text-gray-600">Configure e gerencie sua conexão com WhatsApp Business API</p>
            </div>
            <Badge variant={isConnected ? "default" : "secondary"} className="flex items-center gap-2">
              {isConnected ? (
                <>
                  <CheckCircle className="h-4 w-4" />
                  Conectado
                </>
              ) : (
                <>
                  <XCircle className="h-4 w-4" />
                  Desconectado
                </>
              )}
            </Badge>
          </div>

          <Tabs defaultValue="config" className="space-y-6">
            <TabsList>
              <TabsTrigger value="config">Configuração</TabsTrigger>
              <TabsTrigger value="test">Teste de Envio</TabsTrigger>
              <TabsTrigger value="simulate">Simular Recebimento</TabsTrigger>
            </TabsList>

            <TabsContent value="config" className="space-y-6">
              {/* Connection Status */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Smartphone className="h-5 w-5" />
                    Status da Conexão
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {isConnected ? (
                    <Alert>
                      <CheckCircle className="h-4 w-4" />
                      <AlertDescription>
                        WhatsApp Business API conectado com sucesso! Você pode enviar e receber mensagens.
                      </AlertDescription>
                    </Alert>
                  ) : (
                    <Alert variant="destructive">
                      <XCircle className="h-4 w-4" />
                      <AlertDescription>
                        WhatsApp Business API não está configurado. Configure as credenciais abaixo para começar.
                      </AlertDescription>
                    </Alert>
                  )}
                </CardContent>
              </Card>

              {/* Configuration Form */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Settings className="h-5 w-5" />
                    Configuração da API
                  </CardTitle>
                  <CardDescription>Configure suas credenciais do WhatsApp Business API</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="phoneNumberId">Phone Number ID</Label>
                      <Input
                        id="phoneNumberId"
                        placeholder="123456789012345"
                        value={config.phoneNumberId}
                        onChange={(e) => setConfig({ ...config, phoneNumberId: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="businessAccountId">Business Account ID</Label>
                      <Input
                        id="businessAccountId"
                        placeholder="123456789012345"
                        value={config.businessAccountId}
                        onChange={(e) => setConfig({ ...config, businessAccountId: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="accessToken">Access Token</Label>
                    <Input
                      id="accessToken"
                      type="password"
                      placeholder="EAAxxxxxxxxxxxxxxxxx"
                      value={config.accessToken}
                      onChange={(e) => setConfig({ ...config, accessToken: e.target.value })}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="webhookToken">Webhook Verify Token</Label>
                    <Input
                      id="webhookToken"
                      placeholder="meu_token_secreto"
                      value={config.webhookToken}
                      onChange={(e) => setConfig({ ...config, webhookToken: e.target.value })}
                    />
                  </div>

                  <Button
                    onClick={handleConnect}
                    disabled={loading || !config.phoneNumberId || !config.accessToken}
                    className="w-full bg-green-600 hover:bg-green-700"
                  >
                    {loading ? "Conectando..." : "Conectar WhatsApp"}
                  </Button>

                  {/* Demo Instructions */}
                  <Alert>
                    <Zap className="h-4 w-4" />
                    <AlertDescription>
                      <strong>Modo Demonstração:</strong> Para testar, use qualquer valor nos campos acima. O sistema
                      simulará a conexão com WhatsApp Business API.
                    </AlertDescription>
                  </Alert>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="test" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Send className="h-5 w-5" />
                    Enviar Mensagem de Teste
                  </CardTitle>
                  <CardDescription>Teste o envio de mensagens para um número específico</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="testPhone">Número do WhatsApp</Label>
                    <Input
                      id="testPhone"
                      placeholder="+5511999999999"
                      value={testMessage.phone}
                      onChange={(e) => setTestMessage({ ...testMessage, phone: e.target.value })}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="testMessage">Mensagem</Label>
                    <Textarea
                      id="testMessage"
                      placeholder="Digite sua mensagem de teste..."
                      value={testMessage.message}
                      onChange={(e) => setTestMessage({ ...testMessage, message: e.target.value })}
                      rows={4}
                    />
                  </div>

                  <Button
                    onClick={handleSendTestMessage}
                    disabled={!isConnected || loading || !testMessage.phone || !testMessage.message}
                    className="w-full bg-blue-600 hover:bg-blue-700"
                  >
                    {loading ? "Enviando..." : "Enviar Mensagem"}
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="simulate" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="h-5 w-5" />
                    Simular Mensagem Recebida
                  </CardTitle>
                  <CardDescription>Simule o recebimento de uma mensagem para testar o sistema</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="simulateFrom">Número do Remetente</Label>
                    <Input
                      id="simulateFrom"
                      placeholder="+5511888888888"
                      value={simulateMessage.from}
                      onChange={(e) => setSimulateMessage({ ...simulateMessage, from: e.target.value })}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="simulateMessage">Mensagem Recebida</Label>
                    <Textarea
                      id="simulateMessage"
                      placeholder="Olá! Gostaria de saber mais sobre seus produtos..."
                      value={simulateMessage.message}
                      onChange={(e) => setSimulateMessage({ ...simulateMessage, message: e.target.value })}
                      rows={4}
                    />
                  </div>

                  <Button
                    onClick={handleSimulateIncoming}
                    disabled={!isConnected || !simulateMessage.from || !simulateMessage.message}
                    className="w-full bg-purple-600 hover:bg-purple-700"
                  >
                    Simular Recebimento
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  )
}
