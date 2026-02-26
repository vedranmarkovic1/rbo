import { type NextRequest, NextResponse } from "next/server"
import { getVehicleById, updateVehicle, deleteVehicle } from "@/lib/vehicle-registry-service"

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    if (!UUID_REGEX.test(params.id)) {
      return NextResponse.json({ error: "Invalid vehicle ID" }, { status: 400 })
    }

    const vehicle = await getVehicleById(params.id)

    if (!vehicle) {
      return NextResponse.json({ error: "Vehicle not found" }, { status: 404 })
    }

    return NextResponse.json(vehicle)
  } catch (error) {
    console.error("Error in GET /api/vehicles/[id]:", error)
    return NextResponse.json({ error: "Failed to fetch vehicle" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await request.json()

    // Validate required fields
    if (!body.license_plate) {
      return NextResponse.json({ error: "License plate is required" }, { status: 400 })
    }

    const vehicle = await updateVehicle(params.id, body)
    return NextResponse.json(vehicle)
  } catch (error) {
    console.error("Error in PUT /api/vehicles/[id]:", error)
    return NextResponse.json({ error: "Failed to update vehicle" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await deleteVehicle(params.id)
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error in DELETE /api/vehicles/[id]:", error)
    return NextResponse.json({ error: "Failed to delete vehicle" }, { status: 500 })
  }
}
