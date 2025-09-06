"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Activity, Shield, Users, AlertTriangle } from "lucide-react"

interface StatsCardsProps {
  totalAttempts: number
  uniqueDevices: number
  repeatedDevices: string[]
  isLoading?: boolean
}

export function StatsCards({ totalAttempts, uniqueDevices, repeatedDevices, isLoading }: StatsCardsProps) {
  const stats = [
    {
      title: "Total Attempts",
      value: isLoading ? "..." : totalAttempts.toLocaleString(),
      icon: Activity,
      description: "Connection attempts logged",
      color: "text-chart-1",
    },
    {
      title: "Unique Devices",
      value: isLoading ? "..." : uniqueDevices.toLocaleString(),
      icon: Users,
      description: "Different MAC addresses",
      color: "text-chart-2",
    },
    {
      title: "Repeated Devices",
      value: isLoading ? "..." : repeatedDevices.length.toString(),
      icon: AlertTriangle,
      description: "Devices with multiple attempts",
      color: "text-chart-5",
    },
    {
      title: "Honeypot Status",
      value: "Active",
      icon: Shield,
      description: "Monitoring network traffic",
      color: "text-chart-3",
    },
  ]

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon
        return (
          <Card key={stat.title} className="bg-card border-border">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-card-foreground">{stat.title}</CardTitle>
              <Icon className={`h-4 w-4 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-card-foreground">{stat.value}</div>
              <p className="text-xs text-muted-foreground">{stat.description}</p>
              {stat.title === "Honeypot Status" && (
                <Badge variant="outline" className="mt-2 text-chart-3 border-chart-3">
                  Live Monitoring
                </Badge>
              )}
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
