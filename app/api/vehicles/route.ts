import { type NextRequest, NextResponse } from "next/server"
import { getVehicles, createVehicle } from "@/lib/vehicle-registry-service"

export async function GET() {
  try {
    const vehicles = await getVehicles()
    return NextResponse.json(vehicles)
  } catch (error) {
    console.error("Error in GET /api/vehicles:", error)
    return NextResponse.json({ error: "Failed to fetch vehicles" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    // Validate required fields
    if (!body.license_plate) {
      return NextResponse.json({ error: "License plate is required" }, { status: 400 })
    }

    const vehicle = await createVehicle(body)
    return NextResponse.json(vehicle, { status: 201 })
  } catch (error) {
    console.error("Error in POST /api/vehicles:", error)
    return NextResponse.json({ error: "Failed to create vehicle" }, { status: 500 })
  }
}
