// In-memory data store for Wi-Fi Honeypot simulation
import type { ConnectionAttempt } from "./types"
import { generateFakeConnectionAttempt } from "./data-generator"

// In-memory storage for connection attempts
let connectionAttempts: (ConnectionAttempt & { _id: string })[] = []

// Initialize with some sample data
function initializeData() {
  if (connectionAttempts.length === 0) {
    for (let i = 0; i < 50; i++) {
      connectionAttempts.push({
        _id: `init_${Date.now()}_${i}`,
        ...generateFakeConnectionAttempt(),
      })
    }
  }
}

// Get all connection attempts with pagination
export function getConnectionAttempts(limit = 100, offset = 0) {
  initializeData()
  return {
    data: connectionAttempts.slice(offset, offset + limit),
    total: connectionAttempts.length,
  }
}

// Add a new connection attempt
export function addConnectionAttempt(attempt: ConnectionAttempt) {
  const newAttempt = {
    _id: `conn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    ...attempt,
  }
  connectionAttempts.unshift(newAttempt) // Add to beginning for newest first
  return newAttempt
}

// Get statistics
export function getConnectionStats() {
  initializeData()
  const uniqueDevices = new Set(connectionAttempts.map((c) => c.macAddress)).size
  const uniqueSSIDs = new Set(connectionAttempts.map((c) => c.ssid)).size
  const repeatedDevices = connectionAttempts.filter(
    (c) => connectionAttempts.filter((other) => other.macAddress === c.macAddress).length > 1,
  ).length

  return {
    totalAttempts: connectionAttempts.length,
    uniqueDevices,
    uniqueSSIDs,
    repeatedDevices,
  }
}

// Clear all data (for testing)
export function clearAllData() {
  connectionAttempts = []
}
