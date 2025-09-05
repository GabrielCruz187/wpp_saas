"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"

interface ConversionChartProps {
  data: Array<{
    date: string
    conversions: number
    leads: number
    rate: number
  }>
}

export function ConversionChart({ data }: ConversionChartProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Taxa de Conversão</CardTitle>
        <CardDescription>Conversões e leads por período</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="leads" fill="#e5e7eb" name="Leads" />
            <Bar dataKey="conversions" fill="#10b981" name="Conversões" />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}
