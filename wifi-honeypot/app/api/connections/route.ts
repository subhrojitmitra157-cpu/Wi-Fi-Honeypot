import { type NextRequest, NextResponse } from "next/server"
import type { ConnectionAttempt } from "@/lib/types"
import { getConnectionAttempts, addConnectionAttempt } from "@/lib/data-store"

// GET - Fetch all connection attempts
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const limit = Number.parseInt(searchParams.get("limit") || "100")
    const offset = Number.parseInt(searchParams.get("offset") || "0")

    const result = getConnectionAttempts(limit, offset)

    return NextResponse.json({
      success: true,
      data: result.data,
      total: result.total,
    })
  } catch (error) {
    console.error("Error fetching connections:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch connections" }, { status: 500 })
  }
}

// POST - Log a new connection attempt
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { macAddress, ssid, deviceType, signalStrength } = body

    if (!macAddress || !ssid) {
      return NextResponse.json({ success: false, error: "MAC address and SSID are required" }, { status: 400 })
    }

    const connectionAttempt: ConnectionAttempt = {
      timestamp: new Date(),
      macAddress,
      ssid,
      deviceType,
      signalStrength,
    }

    const savedAttempt = addConnectionAttempt(connectionAttempt)

    return NextResponse.json({
      success: true,
      data: savedAttempt,
    })
  } catch (error) {
    console.error("Error logging connection:", error)
    return NextResponse.json({ success: false, error: "Failed to log connection" }, { status: 500 })
  }
}
