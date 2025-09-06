"use client"
import { StatsCards } from "@/components/stats-cards"
import { ConnectionsTable } from "@/components/connections-table"
import { ConnectionStatus } from "@/components/connection-status"
import { useWebSocket } from "@/hooks/use-websocket"
import { Shield, Wifi } from "lucide-react"

export default function Dashboard() {
  const { connections, stats, isConnected, isLoading, refresh } = useWebSocket()

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <Shield className="h-6 w-6 text-primary" />
                <Wifi className="h-5 w-5 text-chart-2" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-card-foreground">Wi-Fi Honeypot Monitor</h1>
                <p className="text-sm text-muted-foreground">Educational cybersecurity simulation dashboard</p>
              </div>
            </div>
            {/* Connection Status Indicator */}
            <ConnectionStatus isConnected={isConnected} isLoading={isLoading} />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        <div className="space-y-6">
          {/* Statistics Cards */}
          <StatsCards
            totalAttempts={stats.totalAttempts}
            uniqueDevices={stats.uniqueDevices}
            repeatedDevices={stats.repeatedDevices}
            isLoading={isLoading}
          />

          {/* Connections Table */}
          <ConnectionsTable
            connections={connections}
            repeatedDevices={stats.repeatedDevices}
            onRefresh={refresh}
            isLoading={isLoading}
          />
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-card mt-12">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <p>Wi-Fi Honeypot Simulation - Educational Use Only</p>
            <div className="flex items-center gap-4">
              {/* Real-time Status Indicator */}
              <span className="flex items-center gap-1">
                <div className={`w-2 h-2 rounded-full ${isConnected ? "bg-chart-3 animate-pulse" : "bg-muted"}`} />
                {isConnected ? "Real-time Active" : "Offline"}
              </span>
              <p>Last updated: {new Date().toLocaleTimeString()}</p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
