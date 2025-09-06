"use client"

// Custom hook for WebSocket connection management
import { useEffect, useState, useCallback } from "react"
import { io, type Socket } from "socket.io-client"
import type { ConnectionAttempt, ConnectionStats } from "@/lib/types"

interface UseWebSocketReturn {
  connections: ConnectionAttempt[]
  stats: ConnectionStats
  isConnected: boolean
  isLoading: boolean
  refresh: () => void
}

export function useWebSocket(): UseWebSocketReturn {
  const [socket, setSocket] = useState<Socket | null>(null)
  const [connections, setConnections] = useState<ConnectionAttempt[]>([])
  const [stats, setStats] = useState<ConnectionStats>({
    totalAttempts: 0,
    uniqueDevices: 0,
    repeatedDevices: [],
  })
  const [isConnected, setIsConnected] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Initialize WebSocket connection
    const socketInstance = io({
      path: "/api/socket",
      addTrailingSlash: false,
    })

    socketInstance.on("connect", () => {
      console.log("[v0] WebSocket connected")
      setIsConnected(true)
      setIsLoading(false)
    })

    socketInstance.on("disconnect", () => {
      console.log("[v0] WebSocket disconnected")
      setIsConnected(false)
    })

    socketInstance.on("initial-data", (data: { connections: ConnectionAttempt[]; stats: ConnectionStats }) => {
      console.log("[v0] Received initial data:", data)
      setConnections(data.connections)
      setStats(data.stats)
      setIsLoading(false)
    })

    socketInstance.on("new-connection", (connection: ConnectionAttempt) => {
      console.log("[v0] New connection received:", connection)
      setConnections((prev) => [connection, ...prev].slice(0, 50)) // Keep only latest 50
    })

    socketInstance.on("stats-update", (newStats: ConnectionStats) => {
      console.log("[v0] Stats updated:", newStats)
      setStats(newStats)
    })

    socketInstance.on("connect_error", (error) => {
      console.error("[v0] WebSocket connection error:", error)
      setIsLoading(false)
    })

    setSocket(socketInstance)

    return () => {
      socketInstance.disconnect()
    }
  }, [])

  const refresh = useCallback(() => {
    if (socket && isConnected) {
      setIsLoading(true)
      socket.emit("request-refresh")
    }
  }, [socket, isConnected])

  return {
    connections,
    stats,
    isConnected,
    isLoading,
    refresh,
  }
}
