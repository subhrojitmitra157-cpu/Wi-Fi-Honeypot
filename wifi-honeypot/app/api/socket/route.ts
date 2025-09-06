// WebSocket API route for Next.js
import type { NextRequest } from "next/server"
import { Server as SocketIOServer } from "socket.io"
import { generateFakeConnectionAttempt } from "@/lib/data-generator"
import type { ConnectionAttempt } from "@/lib/types"

// Store the socket server instance
let io: SocketIOServer | undefined

export async function GET(req: NextRequest) {
  if (!io) {
    console.log("[v0] Initializing Socket.IO server")

    // Create a mock HTTP server for Socket.IO
    const httpServer = {
      listen: () => {},
      on: () => {},
      emit: () => {},
    } as any

    io = new SocketIOServer(httpServer, {
      path: "/api/socket",
      addTrailingSlash: false,
      cors: {
        origin: "*",
        methods: ["GET", "POST"],
      },
    })

    io.on("connection", (socket) => {
      console.log("[v0] Client connected:", socket.id)

      // Send initial data
      const initialConnections = Array.from({ length: 10 }, () => ({
        _id: `initial_${Date.now()}_${Math.random()}`,
        ...generateFakeConnectionAttempt(),
      }))

      socket.emit("initial-data", {
        connections: initialConnections,
        stats: {
          totalAttempts: Math.floor(Math.random() * 1000) + 100,
          uniqueDevices: Math.floor(Math.random() * 50) + 20,
          repeatedDevices: ["00:1B:44:11:3A:B7", "A4:C3:F0:85:AC:2D", "08:00:27:FC:A8:C8"],
        },
      })

      // Simulate real-time data
      const interval = setInterval(
        () => {
          const newConnection: ConnectionAttempt = {
            _id: `live_${Date.now()}_${Math.random()}`,
            ...generateFakeConnectionAttempt(),
          }

          socket.emit("new-connection", newConnection)

          // Occasionally update stats
          if (Math.random() > 0.8) {
            socket.emit("stats-update", {
              totalAttempts: Math.floor(Math.random() * 1000) + 100,
              uniqueDevices: Math.floor(Math.random() * 50) + 20,
              repeatedDevices: ["00:1B:44:11:3A:B7", "A4:C3:F0:85:AC:2D", "08:00:27:FC:A8:C8"],
            })
          }
        },
        Math.random() * 5000 + 2000,
      )

      socket.on("request-refresh", () => {
        const refreshConnections = Array.from({ length: 15 }, () => ({
          _id: `refresh_${Date.now()}_${Math.random()}`,
          ...generateFakeConnectionAttempt(),
        }))

        socket.emit("initial-data", {
          connections: refreshConnections,
          stats: {
            totalAttempts: Math.floor(Math.random() * 1000) + 100,
            uniqueDevices: Math.floor(Math.random() * 50) + 20,
            repeatedDevices: ["00:1B:44:11:3A:B7", "A4:C3:F0:85:AC:2D", "08:00:27:FC:A8:C8"],
          },
        })
      })

      socket.on("disconnect", () => {
        console.log("[v0] Client disconnected:", socket.id)
        clearInterval(interval)
      })
    })
  }

  return new Response("WebSocket server initialized", { status: 200 })
}
