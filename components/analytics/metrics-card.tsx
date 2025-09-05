import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { LucideIcon } from "lucide-react"

interface MetricsCardProps {
  title: string
  value: string | number
  change?: {
    value: number
    period: string
  }
  icon: LucideIcon
  color?: "green" | "blue" | "purple" | "orange" | "red"
}

export function MetricsCard({ title, value, change, icon: Icon, color = "blue" }: MetricsCardProps) {
  const colorClasses = {
    green: "text-green-600 bg-green-100",
    blue: "text-blue-600 bg-blue-100",
    purple: "text-purple-600 bg-purple-100",
    orange: "text-orange-600 bg-orange-100",
    red: "text-red-600 bg-red-100",
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-gray-600">{title}</CardTitle>
        <div className={`p-2 rounded-lg ${colorClasses[color]}`}>
          <Icon className="h-4 w-4" />
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold text-gray-900">{value}</div>
        {change && (
          <p className={`text-xs mt-1 ${change.value >= 0 ? "text-green-600" : "text-red-600"}`}>
            {change.value >= 0 ? "+" : ""}
            {change.value}% {change.period}
          </p>
        )}
      </CardContent>
    </Card>
  )
}
