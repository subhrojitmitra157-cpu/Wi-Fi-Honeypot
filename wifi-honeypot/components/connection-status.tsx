// Component to show WebSocket connection status
import { Badge } from "@/components/ui/badge"
import { Wifi, WifiOff, Loader2 } from "lucide-react"

interface ConnectionStatusProps {
  isConnected: boolean
  isLoading: boolean
}

export function ConnectionStatus({ isConnected, isLoading }: ConnectionStatusProps) {
  if (isLoading) {
    return (
      <Badge variant="outline" className="text-muted-foreground border-muted-foreground">
        <Loader2 className="h-3 w-3 mr-1 animate-spin" />
        Connecting...
      </Badge>
    )
  }

  if (isConnected) {
    return (
      <Badge variant="outline" className="text-chart-3 border-chart-3">
        <Wifi className="h-3 w-3 mr-1" />
        Live
      </Badge>
    )
  }

  return (
    <Badge variant="destructive">
      <WifiOff className="h-3 w-3 mr-1" />
      Disconnected
    </Badge>
  )
}
