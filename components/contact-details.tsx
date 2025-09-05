"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { db } from "@/lib/database"
import { whatsappService } from "@/lib/whatsapp"
import { useAuth } from "@/components/auth-provider"
import { Phone, Mail, Tag, MessageCircle, Send, Clock, User } from "lucide-react"
import type { Contact, Message } from "@/lib/types"

interface ContactDetailsProps {
  contact: Contact
  onEdit: () => void
  onClose: () => void
}

export function ContactDetails({ contact, onEdit, onClose }: ContactDetailsProps) {
  const { user } = useAuth()
  const [messages, setMessages] = useState<Message[]>([])
  const [newMessage, setNewMessage] = useState("")
  const [loading, setLoading] = useState(false)
  const [sendingMessage, setSendingMessage] = useState(false)

  useEffect(() => {
    loadMessages()
  }, [contact.id])

  const loadMessages = async () => {
    setLoading(true)
    try {
      const messagesData = await db.getMessagesByContactId(contact.id)
      setMessages(messagesData.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()))
    } catch (error) {
      console.error("Error loading messages:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleSendMessage = async () => {
    if (!user || !newMessage.trim()) return

    setSendingMessage(true)
    try {
      const result = await whatsappService.sendMessage(contact.phone, newMessage, user.id)
      if (result.success) {
        setNewMessage("")
        await loadMessages() // Reload messages
      }
    } catch (error) {
      console.error("Error sending message:", error)
    } finally {
      setSendingMessage(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-full bg-green-100 flex items-center justify-center">
                <User className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <CardTitle className="text-2xl">{contact.name}</CardTitle>
                <div className="flex items-center gap-2 mt-1">
                  <Badge variant={contact.status === "active" ? "default" : "secondary"}>
                    {contact.status === "active" ? "Ativo" : contact.status === "inactive" ? "Inativo" : "Bloqueado"}
                  </Badge>
                  <span className="text-sm text-gray-500">
                    Criado em {new Date(contact.createdAt).toLocaleDateString("pt-BR")}
                  </span>
                </div>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={onEdit}>
                Editar
              </Button>
              <Button variant="outline" onClick={onClose}>
                Fechar
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-gray-400" />
              <span>{contact.phone}</span>
            </div>
            {contact.email && (
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-gray-400" />
                <span>{contact.email}</span>
              </div>
            )}
          </div>
          {contact.tags.length > 0 && (
            <div className="flex items-center gap-2 mt-4">
              <Tag className="h-4 w-4 text-gray-400" />
              <div className="flex flex-wrap gap-1">
                {contact.tags.map((tag) => (
                  <Badge key={tag} variant="outline">
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Tabs defaultValue="messages" className="space-y-4">
        <TabsList>
          <TabsTrigger value="messages">Mensagens</TabsTrigger>
          <TabsTrigger value="notes">Notas</TabsTrigger>
          <TabsTrigger value="activity">Atividade</TabsTrigger>
        </TabsList>

        <TabsContent value="messages" className="space-y-4">
          {/* Messages History */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageCircle className="h-5 w-5" />
                Histórico de Mensagens
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4 max-h-96 overflow-y-auto">
                {loading ? (
                  <div className="text-center py-4">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-green-600 mx-auto"></div>
                  </div>
                ) : messages.length > 0 ? (
                  messages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex ${message.type === "outgoing" ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                          message.type === "outgoing" ? "bg-green-600 text-white" : "bg-gray-100 text-gray-900"
                        }`}
                      >
                        <p className="text-sm">{message.content}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <Clock className="h-3 w-3 opacity-70" />
                          <span className="text-xs opacity-70">
                            {new Date(message.timestamp).toLocaleString("pt-BR")}
                          </span>
                          {message.type === "outgoing" && (
                            <Badge
                              variant="secondary"
                              className={`text-xs ${
                                message.status === "read"
                                  ? "bg-blue-100 text-blue-800"
                                  : message.status === "delivered"
                                    ? "bg-green-100 text-green-800"
                                    : "bg-gray-100 text-gray-800"
                              }`}
                            >
                              {message.status === "read"
                                ? "Lida"
                                : message.status === "delivered"
                                  ? "Entregue"
                                  : "Enviada"}
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500 text-center py-4">Nenhuma mensagem encontrada</p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Send Message */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Send className="h-5 w-5" />
                Enviar Mensagem
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <Textarea
                  placeholder="Digite sua mensagem..."
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  rows={3}
                />
                <Button
                  onClick={handleSendMessage}
                  disabled={!newMessage.trim() || sendingMessage}
                  className="bg-green-600 hover:bg-green-700"
                >
                  {sendingMessage ? "Enviando..." : "Enviar Mensagem"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notes">
          <Card>
            <CardHeader>
              <CardTitle>Notas do Contato</CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea placeholder="Adicione suas observações sobre este contato..." rows={6} />
              <Button className="mt-4 bg-green-600 hover:bg-green-700">Salvar Notas</Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="activity">
          <Card>
            <CardHeader>
              <CardTitle>Linha do Tempo</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="h-2 w-2 rounded-full bg-green-600 mt-2"></div>
                  <div>
                    <p className="text-sm font-medium">Contato criado</p>
                    <p className="text-xs text-gray-500">{new Date(contact.createdAt).toLocaleString("pt-BR")}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="h-2 w-2 rounded-full bg-blue-600 mt-2"></div>
                  <div>
                    <p className="text-sm font-medium">Última mensagem</p>
                    <p className="text-xs text-gray-500">
                      {messages.length > 0
                        ? new Date(messages[messages.length - 1].timestamp).toLocaleString("pt-BR")
                        : "Nenhuma mensagem"}
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
