import { type NextRequest, NextResponse } from "next/server"
import { getConnectionAttempts } from "@/lib/data-store"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const format = searchParams.get("format") || "json"
    const limit = Number.parseInt(searchParams.get("limit") || "1000")

    const result = getConnectionAttempts(limit, 0)
    const data = result.data

    if (format === "csv") {
      // Convert to CSV format
      const csvHeader = "Timestamp,MAC Address,SSID,Device Type,Signal Strength\n"
      const csvData = data
        .map(
          (item) =>
            `${item.timestamp.toISOString()},${item.macAddress},${item.ssid},${item.deviceType || "Unknown"},${item.signalStrength || "N/A"}`,
        )
        .join("\n")

      const csvContent = csvHeader + csvData

      return new NextResponse(csvContent, {
        headers: {
          "Content-Type": "text/csv",
          "Content-Disposition": 'attachment; filename="wifi_connections.csv"',
        },
      })
    }

    // Default to JSON format
    return NextResponse.json({
      success: true,
      data,
      exportedAt: new Date().toISOString(),
      format: "json",
      total: result.total,
    })
  } catch (error) {
    console.error("Error exporting data:", error)
    return NextResponse.json({ success: false, error: "Failed to export data" }, { status: 500 })
  }
}
