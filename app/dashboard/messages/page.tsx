"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { DashboardLayout } from "@/components/dashboard-layout"
import { ProtectedRoute } from "@/components/protected-route"
import { db } from "@/lib/database"
import { whatsappService } from "@/lib/whatsapp"
import { useAuth } from "@/components/auth-provider"
import { MessageCircle, Search, Send, Clock, User, Phone } from "lucide-react"
import type { Contact, Message } from "@/lib/types"

export default function MessagesPage() {
  const { user } = useAuth()
  const [contacts, setContacts] = useState<Contact[]>([])
  const [messages, setMessages] = useState<Message[]>([])
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null)
  const [contactMessages, setContactMessages] = useState<Message[]>([])
  const [newMessage, setNewMessage] = useState("")
  const [searchTerm, setSearchTerm] = useState("")
  const [loading, setLoading] = useState(true)
  const [sendingMessage, setSendingMessage] = useState(false)

  useEffect(() => {
    loadData()
  }, [user])

  useEffect(() => {
    if (selectedContact) {
      loadContactMessages(selectedContact.id)
    }
  }, [selectedContact])

  const loadData = async () => {
    if (!user) return

    try {
      const [contactsData, messagesData] = await Promise.all([
        db.getContactsByUserId(user.id),
        db.getMessagesByUserId(user.id),
      ])

      setContacts(contactsData)
      setMessages(messagesData)

      // Select first contact by default
      if (contactsData.length > 0 && !selectedContact) {
        setSelectedContact(contactsData[0])
      }
    } catch (error) {
      console.error("Error loading data:", error)
    } finally {
      setLoading(false)
    }
  }

  const loadContactMessages = async (contactId: string) => {
    try {
      const messagesData = await db.getMessagesByContactId(contactId)
      setContactMessages(messagesData.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()))
    } catch (error) {
      console.error("Error loading contact messages:", error)
    }
  }

  const handleSendMessage = async () => {
    if (!user || !selectedContact || !newMessage.trim()) return

    setSendingMessage(true)
    try {
      const result = await whatsappService.sendMessage(selectedContact.phone, newMessage, user.id)
      if (result.success) {
        setNewMessage("")
        await loadContactMessages(selectedContact.id)
      }
    } catch (error) {
      console.error("Error sending message:", error)
    } finally {
      setSendingMessage(false)
    }
  }

  const filteredContacts = contacts.filter(
    (contact) => contact.name.toLowerCase().includes(searchTerm.toLowerCase()) || contact.phone.includes(searchTerm),
  )

  const getLastMessage = (contactId: string) => {
    const contactMsgs = messages.filter((m) => m.contactId === contactId)
    return contactMsgs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())[0]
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
          {/* Header */}
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Mensagens</h1>
            <p className="text-gray-600">Central de conversas do WhatsApp</p>
          </div>

          <div className="grid lg:grid-cols-3 gap-6 h-[calc(100vh-200px)]">
            {/* Contacts List */}
            <Card className="lg:col-span-1">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageCircle className="h-5 w-5" />
                  Conversas
                </CardTitle>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <Input
                    placeholder="Buscar contatos..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <div className="max-h-96 overflow-y-auto">
                  {filteredContacts.map((contact) => {
                    const lastMessage = getLastMessage(contact.id)
                    const isSelected = selectedContact?.id === contact.id

                    return (
                      <div
                        key={contact.id}
                        className={`p-4 border-b cursor-pointer hover:bg-gray-50 transition-colors ${
                          isSelected ? "bg-green-50 border-l-4 border-l-green-600" : ""
                        }`}
                        onClick={() => setSelectedContact(contact)}
                      >
                        <div className="flex items-start gap-3">
                          <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center">
                            <User className="h-5 w-5 text-gray-600" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <p className="text-sm font-medium text-gray-900 truncate">{contact.name}</p>
                              {lastMessage && (
                                <p className="text-xs text-gray-500">
                                  {new Date(lastMessage.timestamp).toLocaleDateString("pt-BR")}
                                </p>
                              )}
                            </div>
                            <div className="flex items-center gap-2 mt-1">
                              <Phone className="h-3 w-3 text-gray-400" />
                              <p className="text-xs text-gray-500">{contact.phone}</p>
                            </div>
                            {lastMessage && (
                              <p className="text-xs text-gray-600 truncate mt-1">
                                {lastMessage.type === "outgoing" ? "Você: " : ""}
                                {lastMessage.content}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Chat Area */}
            <Card className="lg:col-span-2 flex flex-col">
              {selectedContact ? (
                <>
                  {/* Chat Header */}
                  <CardHeader className="border-b">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center">
                        <User className="h-5 w-5 text-green-600" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">{selectedContact.name}</CardTitle>
                        <p className="text-sm text-gray-500">{selectedContact.phone}</p>
                      </div>
                      <div className="ml-auto">
                        <Badge variant={selectedContact.status === "active" ? "default" : "secondary"}>
                          {selectedContact.status === "active" ? "Ativo" : "Inativo"}
                        </Badge>
                      </div>
                    </div>
                  </CardHeader>

                  {/* Messages */}
                  <CardContent className="flex-1 overflow-y-auto p-4">
                    <div className="space-y-4">
                      {contactMessages.map((message) => (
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
                                {new Date(message.timestamp).toLocaleTimeString("pt-BR", {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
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
                                  {message.status === "read" ? "✓✓" : message.status === "delivered" ? "✓" : "○"}
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>

                  {/* Message Input */}
                  <div className="border-t p-4">
                    <div className="flex gap-2">
                      <Textarea
                        placeholder="Digite sua mensagem..."
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        rows={2}
                        className="flex-1"
                        onKeyPress={(e) => {
                          if (e.key === "Enter" && !e.shiftKey) {
                            e.preventDefault()
                            handleSendMessage()
                          }
                        }}
                      />
                      <Button
                        onClick={handleSendMessage}
                        disabled={!newMessage.trim() || sendingMessage}
                        className="bg-green-600 hover:bg-green-700"
                      >
                        <Send className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </>
              ) : (
                <CardContent className="flex-1 flex items-center justify-center">
                  <div className="text-center">
                    <MessageCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500">Selecione uma conversa para começar</p>
                  </div>
                </CardContent>
              )}
            </Card>
          </div>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  )
}
