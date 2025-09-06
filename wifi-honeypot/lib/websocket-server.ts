// WebSocket server utility for real-time updates
import { Server as SocketIOServer } from "socket.io"
import type { Server as HTTPServer } from "http"
import { generateFakeConnectionAttempt } from "./data-generator"
import type { ConnectionAttempt } from "./types"

export function initializeWebSocket(server: HTTPServer) {
  const io = new SocketIOServer(server, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"],
    },
  })

  io.on("connection", (socket) => {
    console.log("[v0] Client connected to WebSocket:", socket.id)

    // Send initial data when client connects
    socket.emit("initial-data", {
      connections: [],
      stats: {
        totalAttempts: Math.floor(Math.random() * 1000) + 100,
        uniqueDevices: Math.floor(Math.random() * 50) + 20,
        repeatedDevices: ["00:1B:44:11:3A:B7", "A4:C3:F0:85:AC:2D", "08:00:27:FC:A8:C8"],
      },
    })

    // Simulate real-time connection attempts
    const simulateConnections = () => {
      const newConnection: ConnectionAttempt = {
        _id: `live_${Date.now()}_${Math.random()}`,
        ...generateFakeConnectionAttempt(),
      }

      // Emit new connection to all connected clients
      io.emit("new-connection", newConnection)

      // Update stats periodically
      if (Math.random() > 0.7) {
        const updatedStats = {
          totalAttempts: Math.floor(Math.random() * 1000) + 100,
          uniqueDevices: Math.floor(Math.random() * 50) + 20,
          repeatedDevices: ["00:1B:44:11:3A:B7", "A4:C3:F0:85:AC:2D", "08:00:27:FC:A8:C8"],
        }
        io.emit("stats-update", updatedStats)
      }
    }

    // Start simulation with random intervals (2-8 seconds)
    const connectionInterval = setInterval(
      () => {
        simulateConnections()
      },
      Math.random() * 6000 + 2000,
    )

    socket.on("disconnect", () => {
      console.log("[v0] Client disconnected:", socket.id)
      clearInterval(connectionInterval)
    })

    socket.on("request-refresh", () => {
      // Send fresh data when client requests refresh
      socket.emit("initial-data", {
        connections: Array.from({ length: 10 }, () => ({
          _id: `refresh_${Date.now()}_${Math.random()}`,
          ...generateFakeConnectionAttempt(),
        })),
        stats: {
          totalAttempts: Math.floor(Math.random() * 1000) + 100,
          uniqueDevices: Math.floor(Math.random() * 50) + 20,
          repeatedDevices: ["00:1B:44:11:3A:B7", "A4:C3:F0:85:AC:2D", "08:00:27:FC:A8:C8"],
        },
      })
    })
  })

  return io
}
