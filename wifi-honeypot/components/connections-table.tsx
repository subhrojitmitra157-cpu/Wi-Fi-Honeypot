"use client"

import { useState, useEffect } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ExportDialog } from "./export-dialog"
import { RefreshCw, Download } from "lucide-react"
import type { ConnectionAttempt } from "@/lib/types"

interface ConnectionsTableProps {
  connections: ConnectionAttempt[]
  repeatedDevices: string[]
  onRefresh: () => void
  isLoading: boolean
}

interface ExportOptions {
  format: "json" | "csv"
  limit: number
  dateFrom?: string
  dateTo?: string
  deviceType?: string
  includeRepeated: boolean
  includeStats: boolean
}

export function ConnectionsTable({ connections, repeatedDevices, onRefresh, isLoading }: ConnectionsTableProps) {
  const [sortedConnections, setSortedConnections] = useState<ConnectionAttempt[]>([])
  const [isExporting, setIsExporting] = useState(false)

  useEffect(() => {
    // Sort connections by timestamp (newest first)
    const sorted = [...connections].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    setSortedConnections(sorted)
  }, [connections])

  const formatTimestamp = (timestamp: Date | string) => {
    const date = new Date(timestamp)
    return date.toLocaleString("en-US", {
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    })
  }

  const isRepeatedDevice = (macAddress: string) => {
    return repeatedDevices.includes(macAddress)
  }

  const handleAdvancedExport = async (format: "json" | "csv", options: ExportOptions) => {
    try {
      setIsExporting(true)

      // Filter connections based on options
      let filteredConnections = [...connections]

      if (options.dateFrom) {
        const fromDate = new Date(options.dateFrom)
        filteredConnections = filteredConnections.filter((c) => new Date(c.timestamp) >= fromDate)
      }

      if (options.dateTo) {
        const toDate = new Date(options.dateTo)
        toDate.setHours(23, 59, 59, 999) // End of day
        filteredConnections = filteredConnections.filter((c) => new Date(c.timestamp) <= toDate)
      }

      if (options.deviceType) {
        filteredConnections = filteredConnections.filter((c) => c.deviceType === options.deviceType)
      }

      if (!options.includeRepeated) {
        filteredConnections = filteredConnections.filter((c) => !isRepeatedDevice(c.macAddress))
      }

      // Limit results
      filteredConnections = filteredConnections.slice(0, options.limit)

      // Generate export data
      const exportData = {
        exportedAt: new Date().toISOString(),
        totalRecords: filteredConnections.length,
        filters: {
          dateFrom: options.dateFrom,
          dateTo: options.dateTo,
          deviceType: options.deviceType,
          includeRepeated: options.includeRepeated,
          limit: options.limit,
        },
        ...(options.includeStats && {
          statistics: {
            totalConnections: filteredConnections.length,
            uniqueDevices: new Set(filteredConnections.map((c) => c.macAddress)).size,
            deviceTypes: Object.entries(
              filteredConnections.reduce(
                (acc, c) => {
                  acc[c.deviceType || "Unknown"] = (acc[c.deviceType || "Unknown"] || 0) + 1
                  return acc
                },
                {} as Record<string, number>,
              ),
            ),
            timeRange: {
              earliest:
                filteredConnections.length > 0
                  ? Math.min(...filteredConnections.map((c) => new Date(c.timestamp).getTime()))
                  : null,
              latest:
                filteredConnections.length > 0
                  ? Math.max(...filteredConnections.map((c) => new Date(c.timestamp).getTime()))
                  : null,
            },
          },
        }),
        connections: filteredConnections,
      }

      if (format === "csv") {
        // Generate CSV with statistics header if included
        let csvContent = ""

        if (options.includeStats) {
          csvContent += `# Wi-Fi Honeypot Export Report\n`
          csvContent += `# Generated: ${new Date().toISOString()}\n`
          csvContent += `# Total Records: ${filteredConnections.length}\n`
          csvContent += `# Unique Devices: ${new Set(filteredConnections.map((c) => c.macAddress)).size}\n`
          csvContent += `#\n`
        }

        csvContent += "Timestamp,MAC Address,SSID,Device Type,Signal Strength\n"
        csvContent += filteredConnections
          .map(
            (c) =>
              `${new Date(c.timestamp).toISOString()},${c.macAddress},${c.ssid},${c.deviceType || "Unknown"},${c.signalStrength || "N/A"}`,
          )
          .join("\n")

        const blob = new Blob([csvContent], { type: "text/csv" })
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement("a")
        a.href = url
        a.download = `wifi_connections_${new Date().toISOString().split("T")[0]}.csv`
        a.click()
        window.URL.revokeObjectURL(url)
      } else {
        const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: "application/json" })
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement("a")
        a.href = url
        a.download = `wifi_connections_${new Date().toISOString().split("T")[0]}.json`
        a.click()
        window.URL.revokeObjectURL(url)
      }
    } catch (error) {
      console.error("Export failed:", error)
    } finally {
      setIsExporting(false)
    }
  }

  const handleQuickExport = async (format: "json" | "csv") => {
    try {
      const response = await fetch(`/api/connections/export?format=${format}&limit=1000`)

      if (format === "csv") {
        const csvData = await response.text()
        const blob = new Blob([csvData], { type: "text/csv" })
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement("a")
        a.href = url
        a.download = "wifi_connections.csv"
        a.click()
        window.URL.revokeObjectURL(url)
      } else {
        const jsonData = await response.json()
        const blob = new Blob([JSON.stringify(jsonData, null, 2)], { type: "application/json" })
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement("a")
        a.href = url
        a.download = "wifi_connections.json"
        a.click()
        window.URL.revokeObjectURL(url)
      }
    } catch (error) {
      console.error("Export failed:", error)
    }
  }

  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold text-card-foreground">Recent Connection Attempts</CardTitle>
          <div className="flex items-center gap-2">
            <ExportDialog connections={connections} onExport={handleAdvancedExport} />
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleQuickExport("csv")}
              className="text-xs"
              disabled={isExporting}
            >
              <Download className="h-3 w-3 mr-1" />
              CSV
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleQuickExport("json")}
              className="text-xs"
              disabled={isExporting}
            >
              <Download className="h-3 w-3 mr-1" />
              JSON
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={onRefresh}
              disabled={isLoading}
              className="text-xs bg-transparent"
            >
              <RefreshCw className={`h-3 w-3 mr-1 ${isLoading ? "animate-spin" : ""}`} />
              Refresh
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border border-border">
          <Table>
            <TableHeader>
              <TableRow className="border-border">
                <TableHead className="text-muted-foreground">Timestamp</TableHead>
                <TableHead className="text-muted-foreground">MAC Address</TableHead>
                <TableHead className="text-muted-foreground">SSID</TableHead>
                <TableHead className="text-muted-foreground">Device Type</TableHead>
                <TableHead className="text-muted-foreground">Signal</TableHead>
                <TableHead className="text-muted-foreground">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                // Loading skeleton rows
                Array.from({ length: 5 }).map((_, index) => (
                  <TableRow key={index} className="border-border">
                    <TableCell className="animate-pulse">
                      <div className="h-4 bg-muted rounded w-20"></div>
                    </TableCell>
                    <TableCell className="animate-pulse">
                      <div className="h-4 bg-muted rounded w-32"></div>
                    </TableCell>
                    <TableCell className="animate-pulse">
                      <div className="h-4 bg-muted rounded w-24"></div>
                    </TableCell>
                    <TableCell className="animate-pulse">
                      <div className="h-4 bg-muted rounded w-16"></div>
                    </TableCell>
                    <TableCell className="animate-pulse">
                      <div className="h-4 bg-muted rounded w-12"></div>
                    </TableCell>
                    <TableCell className="animate-pulse">
                      <div className="h-4 bg-muted rounded w-16"></div>
                    </TableCell>
                  </TableRow>
                ))
              ) : sortedConnections.length === 0 ? (
                <TableRow className="border-border">
                  <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                    No connection attempts recorded yet
                  </TableCell>
                </TableRow>
              ) : (
                sortedConnections.map((connection, index) => (
                  <TableRow key={connection._id || index} className="border-border hover:bg-muted/50">
                    <TableCell className="font-mono text-sm text-card-foreground">
                      {formatTimestamp(connection.timestamp)}
                    </TableCell>
                    <TableCell className="font-mono text-sm">
                      <span
                        className={isRepeatedDevice(connection.macAddress) ? "text-chart-5" : "text-card-foreground"}
                      >
                        {connection.macAddress}
                      </span>
                    </TableCell>
                    <TableCell className="text-card-foreground">{connection.ssid}</TableCell>
                    <TableCell className="text-card-foreground">{connection.deviceType}</TableCell>
                    <TableCell className="text-card-foreground">
                      {connection.signalStrength ? `${connection.signalStrength} dBm` : "N/A"}
                    </TableCell>
                    <TableCell>
                      {isRepeatedDevice(connection.macAddress) ? (
                        <Badge variant="destructive" className="text-xs">
                          Repeated
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="text-xs text-chart-3 border-chart-3">
                          New
                        </Badge>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  )
}
