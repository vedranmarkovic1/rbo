import { createServerSupabaseClient } from "@/lib/supabase"

export interface VehicleRecord {
  id: string
  serial_number: string
  license_plate: string
  make_model?: string
  color?: string
  notes?: string
  status: "active" | "inactive"
  is_wanted: boolean
  created_at: string
  updated_at: string
}

export async function getVehicles(): Promise<VehicleRecord[]> {
  const supabase = createServerSupabaseClient()
  const { data, error } = await supabase
    .from("vehicle_registry")
    .select("*")
    .order("serial_number", { ascending: true })

  if (error) {
    console.error("Error fetching vehicles:", error)
    throw new Error("Failed to fetch vehicles")
  }

  return data || []
}

export async function getVehicleById(id: string): Promise<VehicleRecord | null> {
  const supabase = createServerSupabaseClient()
  const { data, error } = await supabase.from("vehicle_registry").select("*").eq("id", id).single()

  if (error) {
    console.error("Error fetching vehicle:", error)
    return null
  }

  return data
}

export async function createVehicle(
  vehicleData: Omit<VehicleRecord, "id" | "serial_number" | "created_at" | "updated_at">,
): Promise<VehicleRecord> {
  const supabase = createServerSupabaseClient()
  // Get the next serial number
  const { data: lastVehicle } = await supabase
    .from("vehicle_registry")
    .select("serial_number")
    .order("serial_number", { ascending: false })
    .limit(1)
    .single()

  let nextSerialNumber = "001"
  if (lastVehicle?.serial_number) {
    const lastNumber = Number.parseInt(lastVehicle.serial_number)
    nextSerialNumber = (lastNumber + 1).toString().padStart(3, "0")
  }

  const { data, error } = await supabase
    .from("vehicle_registry")
    .insert([
      {
        ...vehicleData,
        serial_number: nextSerialNumber,
      },
    ])
    .select()
    .single()

  if (error) {
    console.error("Error creating vehicle:", error)
    throw new Error("Failed to create vehicle")
  }

  return data
}

export async function updateVehicle(id: string, vehicleData: Partial<VehicleRecord>): Promise<VehicleRecord> {
  const supabase = createServerSupabaseClient()
  const { data, error } = await supabase
    .from("vehicle_registry")
    .update({
      ...vehicleData,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select()
    .single()

  if (error) {
    console.error("Error updating vehicle:", error)
    throw new Error("Failed to update vehicle")
  }

  return data
}

export async function deleteVehicle(id: string): Promise<void> {
  const supabase = createServerSupabaseClient()
  const { error } = await supabase.from("vehicle_registry").delete().eq("id", id)

  if (error) {
    console.error("Error deleting vehicle:", error)
    throw new Error("Failed to delete vehicle")
  }
}
