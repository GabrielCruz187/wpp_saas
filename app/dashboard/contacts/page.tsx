"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { DashboardLayout } from "@/components/dashboard-layout"
import { ProtectedRoute } from "@/components/protected-route"
import { ContactForm } from "@/components/contact-form"
import { ContactDetails } from "@/components/contact-details"
import { db } from "@/lib/database"
import { useAuth } from "@/components/auth-provider"
import { Plus, Search, Phone, Mail, Tag, Filter, Download, Upload, Eye } from "lucide-react"
import type { Contact } from "@/lib/types"

type ViewMode = "grid" | "form" | "details"

export default function ContactsPage() {
  const { user } = useAuth()
  const [contacts, setContacts] = useState<Contact[]>([])
  const [filteredContacts, setFilteredContacts] = useState<Contact[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [tagFilter, setTagFilter] = useState<string>("all")
  const [loading, setLoading] = useState(true)
  const [viewMode, setViewMode] = useState<ViewMode>("grid")
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null)
  const [availableTags, setAvailableTags] = useState<string[]>([])

  useEffect(() => {
    loadContacts()
  }, [user])

  useEffect(() => {
    applyFilters()
  }, [searchTerm, statusFilter, tagFilter, contacts])

  const loadContacts = async () => {
    if (!user) return

    try {
      const contactsData = await db.getContactsByUserId(user.id)
      setContacts(contactsData)

      // Extract unique tags
      const tags = new Set<string>()
      contactsData.forEach((contact) => {
        contact.tags.forEach((tag) => tags.add(tag))
      })
      setAvailableTags(Array.from(tags))
    } catch (error) {
      console.error("Error loading contacts:", error)
    } finally {
      setLoading(false)
    }
  }

  const applyFilters = () => {
    let filtered = contacts

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(
        (contact) =>
          contact.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          contact.phone.includes(searchTerm) ||
          contact.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          contact.tags.some((tag) => tag.toLowerCase().includes(searchTerm.toLowerCase())),
      )
    }

    // Status filter
    if (statusFilter !== "all") {
      filtered = filtered.filter((contact) => contact.status === statusFilter)
    }

    // Tag filter
    if (tagFilter !== "all") {
      filtered = filtered.filter((contact) => contact.tags.includes(tagFilter))
    }

    setFilteredContacts(filtered)
  }

  const handleSaveContact = async (contactData: Omit<Contact, "id" | "createdAt" | "updatedAt">) => {
    try {
      if (selectedContact) {
        // Update existing contact (in a real app, you'd have an update method)
        console.log("Updating contact:", contactData)
      } else {
        // Create new contact
        await db.createContact(contactData)
      }

      await loadContacts()
      setViewMode("grid")
      setSelectedContact(null)
    } catch (error) {
      console.error("Error saving contact:", error)
    }
  }

  const handleViewContact = (contact: Contact) => {
    setSelectedContact(contact)
    setViewMode("details")
  }

  const handleEditContact = () => {
    setViewMode("form")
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
          {viewMode === "grid" && (
            <>
              {/* Header */}
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900">Contatos</h1>
                  <p className="text-gray-600">Gerencie seus leads e clientes ({filteredContacts.length} contatos)</p>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline">
                    <Upload className="h-4 w-4 mr-2" />
                    Importar
                  </Button>
                  <Button variant="outline">
                    <Download className="h-4 w-4 mr-2" />
                    Exportar
                  </Button>
                  <Button
                    className="bg-green-600 hover:bg-green-700"
                    onClick={() => {
                      setSelectedContact(null)
                      setViewMode("form")
                    }}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Novo Contato
                  </Button>
                </div>
              </div>

              {/* Filters */}
              <Card>
                <CardContent className="pt-6">
                  <div className="grid gap-4 md:grid-cols-4">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                      <Input
                        placeholder="Buscar contatos..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                      <SelectTrigger>
                        <SelectValue placeholder="Status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Todos os status</SelectItem>
                        <SelectItem value="active">Ativo</SelectItem>
                        <SelectItem value="inactive">Inativo</SelectItem>
                        <SelectItem value="blocked">Bloqueado</SelectItem>
                      </SelectContent>
                    </Select>
                    <Select value={tagFilter} onValueChange={setTagFilter}>
                      <SelectTrigger>
                        <SelectValue placeholder="Tags" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Todas as tags</SelectItem>
                        {availableTags.map((tag) => (
                          <SelectItem key={tag} value={tag}>
                            {tag}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button variant="outline" className="flex items-center gap-2 bg-transparent">
                      <Filter className="h-4 w-4" />
                      Filtros Avançados
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Contacts Grid */}
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {filteredContacts.map((contact) => (
                  <Card key={contact.id} className="hover:shadow-md transition-shadow">
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-lg">{contact.name}</CardTitle>
                        <div className="flex gap-1">
                          <Button variant="ghost" size="sm" onClick={() => handleViewContact(contact)}>
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Badge variant={contact.status === "active" ? "default" : "secondary"}>
                            {contact.status === "active" ? "Ativo" : "Inativo"}
                          </Badge>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Phone className="h-4 w-4" />
                        {contact.phone}
                      </div>
                      {contact.email && (
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Mail className="h-4 w-4" />
                          {contact.email}
                        </div>
                      )}
                      {contact.tags.length > 0 && (
                        <div className="flex items-center gap-2">
                          <Tag className="h-4 w-4 text-gray-400" />
                          <div className="flex flex-wrap gap-1">
                            {contact.tags.slice(0, 3).map((tag) => (
                              <Badge key={tag} variant="outline" className="text-xs">
                                {tag}
                              </Badge>
                            ))}
                            {contact.tags.length > 3 && (
                              <Badge variant="outline" className="text-xs">
                                +{contact.tags.length - 3}
                              </Badge>
                            )}
                          </div>
                        </div>
                      )}
                      <div className="text-xs text-gray-400">
                        Criado em {new Date(contact.createdAt).toLocaleDateString("pt-BR")}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {filteredContacts.length === 0 && (
                <Card>
                  <CardContent className="text-center py-12">
                    <p className="text-gray-500">
                      {searchTerm || statusFilter !== "all" || tagFilter !== "all"
                        ? "Nenhum contato encontrado com os filtros aplicados."
                        : "Nenhum contato cadastrado ainda."}
                    </p>
                    <Button
                      className="mt-4 bg-green-600 hover:bg-green-700"
                      onClick={() => {
                        setSelectedContact(null)
                        setViewMode("form")
                      }}
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Adicionar Primeiro Contato
                    </Button>
                  </CardContent>
                </Card>
              )}
            </>
          )}

          {viewMode === "form" && (
            <ContactForm
              contact={selectedContact || undefined}
              onSave={handleSaveContact}
              onCancel={() => {
                setViewMode("grid")
                setSelectedContact(null)
              }}
            />
          )}

          {viewMode === "details" && selectedContact && (
            <ContactDetails
              contact={selectedContact}
              onEdit={handleEditContact}
              onClose={() => {
                setViewMode("grid")
                setSelectedContact(null)
              }}
            />
          )}
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  )
}
