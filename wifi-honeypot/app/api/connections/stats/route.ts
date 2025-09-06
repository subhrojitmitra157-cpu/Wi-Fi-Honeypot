import { NextResponse } from "next/server"
import { getConnectionStats } from "@/lib/data-store"

export async function GET() {
  try {
    const stats = getConnectionStats()

    return NextResponse.json({
      success: true,
      data: stats,
    })
  } catch (error) {
    console.error("Error fetching stats:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch statistics" }, { status: 500 })
  }
}
