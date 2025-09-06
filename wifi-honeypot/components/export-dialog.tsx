// Enhanced export dialog with filtering options
"use client"

import { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Download, FileText, Database } from "lucide-react"
import type { ConnectionAttempt } from "@/lib/types"

interface ExportDialogProps {
  connections: ConnectionAttempt[]
  onExport: (format: "json" | "csv", options: ExportOptions) => void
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

export function ExportDialog({ connections, onExport }: ExportDialogProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [options, setOptions] = useState<ExportOptions>({
    format: "csv",
    limit: 1000,
    includeRepeated: true,
    includeStats: true,
  })

  const handleExport = () => {
    onExport(options.format, options)
    setIsOpen(false)
  }

  const deviceTypes = Array.from(new Set(connections.map((c) => c.deviceType).filter(Boolean)))

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="text-xs bg-transparent">
          <Download className="h-3 w-3 mr-1" />
          Export
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md bg-card border-border">
        <DialogHeader>
          <DialogTitle className="text-card-foreground">Export Connection Data</DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Configure export options for Wi-Fi connection attempts
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Format Selection */}
          <div className="space-y-2">
            <Label className="text-card-foreground">Export Format</Label>
            <Select
              value={options.format}
              onValueChange={(value: "json" | "csv") => setOptions((prev) => ({ ...prev, format: value }))}
            >
              <SelectTrigger className="bg-input border-border text-card-foreground">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-card border-border">
                <SelectItem value="csv">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4" />
                    CSV (Spreadsheet)
                  </div>
                </SelectItem>
                <SelectItem value="json">
                  <div className="flex items-center gap-2">
                    <Database className="h-4 w-4" />
                    JSON (Raw Data)
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Limit */}
          <div className="space-y-2">
            <Label className="text-card-foreground">Record Limit</Label>
            <Input
              type="number"
              value={options.limit}
              onChange={(e) => setOptions((prev) => ({ ...prev, limit: Number.parseInt(e.target.value) || 1000 }))}
              className="bg-input border-border text-card-foreground"
              min="1"
              max="10000"
            />
          </div>

          {/* Date Range */}
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-2">
              <Label className="text-card-foreground">From Date</Label>
              <Input
                type="date"
                value={options.dateFrom || ""}
                onChange={(e) => setOptions((prev) => ({ ...prev, dateFrom: e.target.value }))}
                className="bg-input border-border text-card-foreground"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-card-foreground">To Date</Label>
              <Input
                type="date"
                value={options.dateTo || ""}
                onChange={(e) => setOptions((prev) => ({ ...prev, dateTo: e.target.value }))}
                className="bg-input border-border text-card-foreground"
              />
            </div>
          </div>

          {/* Device Type Filter */}
          {deviceTypes.length > 0 && (
            <div className="space-y-2">
              <Label className="text-card-foreground">Device Type</Label>
              <Select
                value={options.deviceType || "all"}
                onValueChange={(value) =>
                  setOptions((prev) => ({ ...prev, deviceType: value === "all" ? undefined : value }))
                }
              >
                <SelectTrigger className="bg-input border-border text-card-foreground">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-card border-border">
                  <SelectItem value="all">All Device Types</SelectItem>
                  {deviceTypes.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Options */}
          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="includeRepeated"
                checked={options.includeRepeated}
                onCheckedChange={(checked) => setOptions((prev) => ({ ...prev, includeRepeated: !!checked }))}
              />
              <Label htmlFor="includeRepeated" className="text-sm text-card-foreground">
                Include repeated devices
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="includeStats"
                checked={options.includeStats}
                onCheckedChange={(checked) => setOptions((prev) => ({ ...prev, includeStats: !!checked }))}
              />
              <Label htmlFor="includeStats" className="text-sm text-card-foreground">
                Include statistics summary
              </Label>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-4">
          <Button variant="outline" onClick={() => setIsOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleExport} className="bg-primary text-primary-foreground">
            Export Data
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
