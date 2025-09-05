"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { DashboardLayout } from "@/components/dashboard-layout"
import { ProtectedRoute } from "@/components/protected-route"
import { db } from "@/lib/database"
import { whatsappService } from "@/lib/whatsapp"
import { useAuth } from "@/components/auth-provider"
import { Send, Plus, Target } from "lucide-react"
import type { Contact, Campaign } from "@/lib/types"

export default function CampaignsPage() {
  const { user } = useAuth()
  const [contacts, setContacts] = useState<Contact[]>([])
  const [campaigns, setCampaigns] = useState<Campaign[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    name: "",
    message: "",
    targetTags: [] as string[],
    selectedContacts: [] as string[],
    scheduledAt: "",
  })
  const [availableTags, setAvailableTags] = useState<string[]>([])

  useEffect(() => {
    loadData()
  }, [user])

  const loadData = async () => {
    if (!user) return

    try {
      const [contactsData, campaignsData] = await Promise.all([
        db.getContactsByUserId(user.id),
        db.getCampaignsByUserId(user.id),
      ])

      setContacts(contactsData)
      setCampaigns(campaignsData)

      // Extract unique tags
      const tags = new Set<string>()
      contactsData.forEach((contact) => {
        contact.tags.forEach((tag) => tags.add(tag))
      })
      setAvailableTags(Array.from(tags))
    } catch (error) {
      console.error("Error loading campaigns data:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleSendCampaign = async () => {
    if (!user || !formData.message.trim()) return

    try {
      // Determine target contacts
      let targetContacts = contacts

      if (formData.targetTags.length > 0) {
        targetContacts = contacts.filter((contact) => contact.tags.some((tag) => formData.targetTags.includes(tag)))
      }

      if (formData.selectedContacts.length > 0) {
        targetContacts = contacts.filter((contact) => formData.selectedContacts.includes(contact.id))
      }

      // Create campaign
      const campaign: Omit<Campaign, "id" | "createdAt" | "updatedAt"> = {
        userId: user.id,
        name: formData.name,
        message: formData.message,
        targetTags: formData.targetTags,
        status: formData.scheduledAt ? "scheduled" : "sent",
        scheduledAt: formData.scheduledAt ? new Date(formData.scheduledAt) : undefined,
        sentAt: formData.scheduledAt ? undefined : new Date(),
      }

      await db.createCampaign(campaign)

      // Send messages if not scheduled
      if (!formData.scheduledAt) {
        const phoneNumbers = targetContacts.map((c) => c.phone)
        await whatsappService.sendBulkMessages(phoneNumbers, formData.message, user.id)
      }

      // Reset form and reload
      setFormData({
        name: "",
        message: "",
        targetTags: [],
        selectedContacts: [],
        scheduledAt: "",
      })
      setShowForm(false)
      await loadData()
    } catch (error) {
      console.error("Error sending campaign:", error)
    }
  }

  const getTargetContactsCount = () => {
    let targetContacts = contacts

    if (formData.targetTags.length > 0) {
      targetContacts = contacts.filter((contact) => contact.tags.some((tag) => formData.targetTags.includes(tag)))
    }

    if (formData.selectedContacts.length > 0) {
      targetContacts = contacts.filter((contact) => formData.selectedContacts.includes(contact.id))
    }

    return targetContacts.length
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
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Campanhas</h1>
              <p className="text-gray-600">Envie mensagens em massa para seus contatos</p>
            </div>
            <Button className="bg-green-600 hover:bg-green-700" onClick={() => setShowForm(!showForm)}>
              <Plus className="h-4 w-4 mr-2" />
              Nova Campanha
            </Button>
          </div>

          {showForm && (
            <Card>
              <CardHeader>
                <CardTitle>Nova Campanha</CardTitle>
                <CardDescription>Configure e envie mensagens para múltiplos contatos</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Nome da Campanha</label>
                  <Input
                    placeholder="Ex: Promoção Black Friday"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Mensagem</label>
                  <Textarea
                    placeholder="Digite a mensagem que será enviada para todos os contatos..."
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    rows={4}
                  />
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Filtrar por Tags</label>
                    <Select
                      value=""
                      onValueChange={(tag) => {
                        if (!formData.targetTags.includes(tag)) {
                          setFormData({
                            ...formData,
                            targetTags: [...formData.targetTags, tag],
                          })
                        }
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selecionar tags" />
                      </SelectTrigger>
                      <SelectContent>
                        {availableTags.map((tag) => (
                          <SelectItem key={tag} value={tag}>
                            {tag}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <div className="flex flex-wrap gap-1">
                      {formData.targetTags.map((tag) => (
                        <Badge
                          key={tag}
                          variant="secondary"
                          className="cursor-pointer"
                          onClick={() =>
                            setFormData({
                              ...formData,
                              targetTags: formData.targetTags.filter((t) => t !== tag),
                            })
                          }
                        >
                          {tag} ×
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">Agendar Envio (Opcional)</label>
                    <Input
                      type="datetime-local"
                      value={formData.scheduledAt}
                      onChange={(e) => setFormData({ ...formData, scheduledAt: e.target.value })}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Target className="h-5 w-5 text-blue-600" />
                    <span className="font-medium">Contatos que receberão a mensagem:</span>
                  </div>
                  <Badge variant="secondary" className="text-lg px-3 py-1">
                    {getTargetContactsCount()}
                  </Badge>
                </div>

                <div className="flex gap-2">
                  <Button
                    onClick={handleSendCampaign}
                    disabled={!formData.name || !formData.message || getTargetContactsCount() === 0}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    <Send className="h-4 w-4 mr-2" />
                    {formData.scheduledAt ? "Agendar Campanha" : "Enviar Agora"}
                  </Button>
                  <Button variant="outline" onClick={() => setShowForm(false)}>
                    Cancelar
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Campaigns List */}
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">Campanhas Recentes</h2>
            {campaigns.map((campaign) => (
              <Card key={campaign.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>{campaign.name}</CardTitle>
                      <CardDescription>
                        {campaign.sentAt
                          ? `Enviada em ${new Date(campaign.sentAt).toLocaleString("pt-BR")}`
                          : campaign.scheduledAt
                            ? `Agendada para ${new Date(campaign.scheduledAt).toLocaleString("pt-BR")}`
                            : "Rascunho"}
                      </CardDescription>
                    </div>
                    <Badge
                      variant={
                        campaign.status === "sent"
                          ? "default"
                          : campaign.status === "scheduled"
                            ? "secondary"
                            : "outline"
                      }
                    >
                      {campaign.status === "sent"
                        ? "Enviada"
                        : campaign.status === "scheduled"
                          ? "Agendada"
                          : "Rascunho"}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <p className="text-sm text-gray-600">{campaign.message}</p>
                    {campaign.targetTags.length > 0 && (
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-500">Tags:</span>
                        {campaign.targetTags.map((tag) => (
                          <Badge key={tag} variant="outline" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}

            {campaigns.length === 0 && (
              <Card>
                <CardContent className="text-center py-12">
                  <Send className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500 mb-4">Nenhuma campanha criada ainda.</p>
                  <Button className="bg-green-600 hover:bg-green-700" onClick={() => setShowForm(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Criar Primeira Campanha
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  )
}
