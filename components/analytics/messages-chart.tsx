"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"

interface MessagesChartProps {
  data: Array<{
    date: string
    received: number
    sent: number
  }>
}

export function MessagesChart({ data }: MessagesChartProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Mensagens ao Longo do Tempo</CardTitle>
        <CardDescription>Volume de mensagens recebidas e enviadas</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Line type="monotone" dataKey="received" stroke="#3b82f6" strokeWidth={2} name="Recebidas" />
            <Line type="monotone" dataKey="sent" stroke="#10b981" strokeWidth={2} name="Enviadas" />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}
