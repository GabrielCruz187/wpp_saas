"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { X, Plus } from "lucide-react"
import type { AutoResponse } from "@/lib/types"

interface AutoResponseFormProps {
  autoResponse?: AutoResponse
  onSave: (autoResponse: Omit<AutoResponse, "id" | "createdAt" | "updatedAt">) => void
  onCancel: () => void
  loading?: boolean
}

export function AutoResponseForm({ autoResponse, onSave, onCancel, loading }: AutoResponseFormProps) {
  const [formData, setFormData] = useState({
    trigger: autoResponse?.trigger || "",
    response: autoResponse?.response || "",
    isActive: autoResponse?.isActive ?? true,
    priority: "medium",
    conditions: [] as string[],
    schedule: {
      enabled: false,
      startTime: "09:00",
      endTime: "18:00",
      days: ["monday", "tuesday", "wednesday", "thursday", "friday"],
    },
  })
  const [newCondition, setNewCondition] = useState("")

  const handleAddCondition = () => {
    if (newCondition.trim() && !formData.conditions.includes(newCondition.trim())) {
      setFormData({
        ...formData,
        conditions: [...formData.conditions, newCondition.trim()],
      })
      setNewCondition("")
    }
  }

  const handleRemoveCondition = (conditionToRemove: string) => {
    setFormData({
      ...formData,
      conditions: formData.conditions.filter((condition) => condition !== conditionToRemove),
    })
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave({
      userId: autoResponse?.userId || "2", // Mock user ID
      trigger: formData.trigger,
      response: formData.response,
      isActive: formData.isActive,
    })
  }

  const messageTemplates = [
    {
      name: "Saudação",
      template: "Olá! Obrigado por entrar em contato. Como posso ajudá-lo hoje?",
    },
    {
      name: "Horário de Funcionamento",
      template:
        "Nosso atendimento funciona de segunda a sexta, das 9h às 18h. Retornaremos seu contato no próximo horário comercial.",
    },
    {
      name: "Informações sobre Preços",
      template:
        "Obrigado pelo interesse! Nossa equipe comercial entrará em contato em breve com informações detalhadas sobre preços e condições.",
    },
    {
      name: "Suporte Técnico",
      template:
        "Recebemos sua solicitação de suporte. Nossa equipe técnica analisará seu caso e retornará em até 24 horas.",
    },
  ]

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>{autoResponse ? "Editar Resposta Automática" : "Nova Resposta Automática"}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Configuration */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label htmlFor="isActive">Status</Label>
                <div className="flex items-center gap-2">
                  <Switch
                    id="isActive"
                    checked={formData.isActive}
                    onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
                  />
                  <span className="text-sm text-gray-600">{formData.isActive ? "Ativa" : "Inativa"}</span>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="trigger">Palavra-chave ou Trigger *</Label>
                <Input
                  id="trigger"
                  placeholder="Ex: preço, horário, suporte"
                  value={formData.trigger}
                  onChange={(e) => setFormData({ ...formData, trigger: e.target.value })}
                  required
                />
                <p className="text-xs text-gray-500">
                  A resposta será enviada quando a mensagem contiver esta palavra-chave
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="priority">Prioridade</Label>
                <Select
                  value={formData.priority}
                  onValueChange={(value) => setFormData({ ...formData, priority: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="high">Alta</SelectItem>
                    <SelectItem value="medium">Média</SelectItem>
                    <SelectItem value="low">Baixa</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Message Templates */}
            <div className="space-y-4">
              <Label>Templates Prontos</Label>
              <div className="grid gap-2 md:grid-cols-2">
                {messageTemplates.map((template) => (
                  <Button
                    key={template.name}
                    type="button"
                    variant="outline"
                    className="h-auto p-3 text-left justify-start bg-transparent"
                    onClick={() => setFormData({ ...formData, response: template.template })}
                  >
                    <div>
                      <p className="font-medium text-sm">{template.name}</p>
                      <p className="text-xs text-gray-500 truncate">{template.template}</p>
                    </div>
                  </Button>
                ))}
              </div>
            </div>

            {/* Response Message */}
            <div className="space-y-2">
              <Label htmlFor="response">Mensagem de Resposta *</Label>
              <Textarea
                id="response"
                placeholder="Digite a mensagem que será enviada automaticamente..."
                value={formData.response}
                onChange={(e) => setFormData({ ...formData, response: e.target.value })}
                rows={4}
                required
              />
              <p className="text-xs text-gray-500">
                Você pode usar variáveis como {"{nome}"}, {"{telefone}"} para personalizar a mensagem
              </p>
            </div>

            {/* Additional Conditions */}
            <div className="space-y-4">
              <Label>Condições Adicionais (Opcional)</Label>
              <div className="flex flex-wrap gap-2 mb-2">
                {formData.conditions.map((condition) => (
                  <Badge key={condition} variant="secondary" className="flex items-center gap-1">
                    {condition}
                    <X className="h-3 w-3 cursor-pointer" onClick={() => handleRemoveCondition(condition)} />
                  </Badge>
                ))}
              </div>
              <div className="flex gap-2">
                <Input
                  placeholder="Ex: contém 'urgente'"
                  value={newCondition}
                  onChange={(e) => setNewCondition(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && (e.preventDefault(), handleAddCondition())}
                />
                <Button type="button" variant="outline" onClick={handleAddCondition}>
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Schedule Configuration */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">Horário de Funcionamento</CardTitle>
                  <Switch
                    checked={formData.schedule.enabled}
                    onCheckedChange={(checked) =>
                      setFormData({
                        ...formData,
                        schedule: { ...formData.schedule, enabled: checked },
                      })
                    }
                  />
                </div>
              </CardHeader>
              {formData.schedule.enabled && (
                <CardContent className="space-y-4">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label>Horário de Início</Label>
                      <Input
                        type="time"
                        value={formData.schedule.startTime}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            schedule: { ...formData.schedule, startTime: e.target.value },
                          })
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Horário de Fim</Label>
                      <Input
                        type="time"
                        value={formData.schedule.endTime}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            schedule: { ...formData.schedule, endTime: e.target.value },
                          })
                        }
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Dias da Semana</Label>
                    <div className="flex flex-wrap gap-2">
                      {[
                        { key: "monday", label: "Seg" },
                        { key: "tuesday", label: "Ter" },
                        { key: "wednesday", label: "Qua" },
                        { key: "thursday", label: "Qui" },
                        { key: "friday", label: "Sex" },
                        { key: "saturday", label: "Sáb" },
                        { key: "sunday", label: "Dom" },
                      ].map((day) => (
                        <Button
                          key={day.key}
                          type="button"
                          variant={formData.schedule.days.includes(day.key) ? "default" : "outline"}
                          size="sm"
                          onClick={() => {
                            const days = formData.schedule.days.includes(day.key)
                              ? formData.schedule.days.filter((d) => d !== day.key)
                              : [...formData.schedule.days, day.key]
                            setFormData({
                              ...formData,
                              schedule: { ...formData.schedule, days },
                            })
                          }}
                        >
                          {day.label}
                        </Button>
                      ))}
                    </div>
                  </div>
                </CardContent>
              )}
            </Card>

            <div className="flex gap-2 pt-4">
              <Button type="submit" disabled={loading} className="bg-green-600 hover:bg-green-700">
                {loading ? "Salvando..." : "Salvar Resposta Automática"}
              </Button>
              <Button type="button" variant="outline" onClick={onCancel}>
                Cancelar
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
