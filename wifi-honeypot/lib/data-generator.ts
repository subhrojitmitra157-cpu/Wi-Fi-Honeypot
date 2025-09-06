// Utility to generate fake Wi-Fi connection data for simulation purposes
export function generateRandomMAC(): string {
  const hexChars = "0123456789ABCDEF"
  let mac = ""
  for (let i = 0; i < 6; i++) {
    if (i > 0) mac += ":"
    mac += hexChars[Math.floor(Math.random() * 16)]
    mac += hexChars[Math.floor(Math.random() * 16)]
  }
  return mac
}

export function generateRandomSSID(): string {
  const commonSSIDs = [
    "FreeWiFi",
    "Guest_Network",
    "Coffee_Shop_WiFi",
    "Hotel_Guest",
    "Public_WiFi",
    "Airport_Free",
    "McDonald_WiFi",
    "Starbucks_WiFi",
    "Library_Public",
    "Mall_Guest",
  ]
  return commonSSIDs[Math.floor(Math.random() * commonSSIDs.length)]
}

export function generateRandomDeviceType(): string {
  const deviceTypes = ["iPhone", "Android", "Laptop", "Tablet", "Smart TV", "IoT Device"]
  return deviceTypes[Math.floor(Math.random() * deviceTypes.length)]
}

export function generateFakeConnectionAttempt() {
  return {
    timestamp: new Date(),
    macAddress: generateRandomMAC(),
    ssid: generateRandomSSID(),
    deviceType: generateRandomDeviceType(),
    signalStrength: Math.floor(Math.random() * 100) - 100, // -100 to 0 dBm
  }
}
