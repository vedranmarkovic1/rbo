"use server"

import { createServerSupabaseClient } from "./supabase"
import type { Location } from "@/types"

export async function getLocations() {
  const supabase = createServerSupabaseClient()

  try {
    const { data, error } = await supabase.from("locations").select("*").order("created_at", { ascending: false })

    if (error) {
      console.error("Грешка при добављању локација:", error)
      return []
    }

    return data as Location[]
  } catch (error) {
    console.error("Грешка при добављању локација:", error)
    return []
  }
}

export async function getLocationById(id: string) {
  const supabase = createServerSupabaseClient()

  try {
    const { data, error } = await supabase.from("locations").select("*").eq("id", id).single()

    if (error) {
      console.error("Грешка при добављању локације:", error)
      return null
    }

    return data as Location
  } catch (error) {
    console.error("Грешка при добављању локације:", error)
    return null
  }
}

export async function createLocation(locationData: Omit<Location, "id" | "created_at" | "updated_at">) {
  const supabase = createServerSupabaseClient()

  try {
    const { data, error } = await supabase.from("locations").insert([locationData]).select()

    if (error) {
      console.error("Грешка при креирању локације:", error)
      return { success: false, message: error.message }
    }

    return { success: true, location: data[0] as Location }
  } catch (error: any) {
    console.error("Грешка при креирању локације:", error)
    return { success: false, message: error.message }
  }
}

export async function updateLocation(
  id: string,
  locationData: Partial<Omit<Location, "id" | "created_at" | "updated_at">>,
) {
  const supabase = createServerSupabaseClient()

  try {
    const { data, error } = await supabase
      .from("locations")
      .update({
        ...locationData,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select()

    if (error) {
      console.error("Грешка при ажурирању локације:", error)
      return { success: false, message: error.message }
    }

    return { success: true, location: data[0] as Location }
  } catch (error: any) {
    console.error("Грешка при ажурирању локације:", error)
    return { success: false, message: error.message }
  }
}

export async function deleteLocation(id: string) {
  const supabase = createServerSupabaseClient()

  try {
    const { error } = await supabase.from("locations").delete().eq("id", id)

    if (error) {
      console.error("Грешка при брисању локације:", error)
      return { success: false, message: error.message }
    }

    return { success: true }
  } catch (error: any) {
    console.error("Грешка при брисању локације:", error)
    return { success: false, message: error.message }
  }
}
