// Type definitions for the Wi-Fi Honeypot simulation
export interface ConnectionAttempt {
  _id?: string
  timestamp: Date
  macAddress: string
  ssid: string
  deviceType?: string
  signalStrength?: number
}

export interface ConnectionStats {
  totalAttempts: number
  uniqueDevices: number
  repeatedDevices: string[]
}
