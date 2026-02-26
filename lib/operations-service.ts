"use server"

import { createServerSupabaseClient } from "./supabase"
import type { Operation } from "@/types"

export async function getOperations() {
  try {
    const supabase = createServerSupabaseClient()

    // Провера да ли је Supabase клијент правилно иницијализован
    if (!supabase) {
      console.error("Supabase клијент није иницијализован")
      return []
    }

    // Узимамо операције са подацима о кориснику који их води
    const { data, error } = await supabase
      .from("operations")
      .select(`
        *,
        lead_user:users!operations_lead_by_fkey(
          id,
          name,
          username,
          rank
        )
      `)
      .order("created_at", { ascending: false })

    if (error) {
      console.error("Грешка при добављању операција:", error)
      return []
    }

    return data as Operation[]
  } catch (error) {
    console.error("Грешка при добављању операција:", error)
    // Враћамо празан низ као резервни механизам
    return []
  }
}

export async function getOperationById(id: string) {
  try {
    const supabase = createServerSupabaseClient()

    // Провера да ли је Supabase клијент правилно иницијализован
    if (!supabase) {
      console.error("Supabase клијент није иницијализован")
      return null
    }

    const { data, error } = await supabase
      .from("operations")
      .select(`
        *,
        lead_user:users!operations_lead_by_fkey(
          id,
          name,
          username,
          rank
        )
      `)
      .eq("id", id)
      .single()

    if (error) {
      console.error("Грешка при добављању операције:", error)
      return null
    }

    return data as Operation
  } catch (error) {
    console.error("Грешка при добављању операције:", error)
    return null
  }
}

export async function createOperation(operationData: Omit<Operation, "id" | "created_at" | "updated_at">) {
  try {
    const supabase = createServerSupabaseClient()

    // Провера да ли је Supabase клијент правилно иницијализован
    if (!supabase) {
      console.error("Supabase клијент није иницијализован")
      return { success: false, message: "Supabase клијент није иницијализован" }
    }

    const { data, error } = await supabase
      .from("operations")
      .insert([operationData])
      .select(`
      *,
      lead_user:users!operations_lead_by_fkey(
        id,
        name,
        username,
        rank
      )
    `)

    if (error) {
      console.error("Грешка при креирању операције:", error)
      return { success: false, message: error.message }
    }

    return { success: true, operation: data[0] as Operation }
  } catch (error: any) {
    console.error("Грешка при креирању операције:", error)
    return { success: false, message: error.message }
  }
}

export async function updateOperation(
  id: string,
  operationData: Partial<Omit<Operation, "id" | "created_at" | "updated_at">>,
) {
  try {
    const supabase = createServerSupabaseClient()

    // Провера да ли је Supabase клијент правилно иницијализован
    if (!supabase) {
      console.error("Supabase клијент није иницијализован")
      return { success: false, message: "Supabase клијент није иницијализован" }
    }

    const { data, error } = await supabase
      .from("operations")
      .update({
        ...operationData,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select(`
        *,
        lead_user:users!operations_lead_by_fkey(
          id,
          name,
          username,
          rank
        )
      `)

    if (error) {
      console.error("Грешка при ажурирању операције:", error)
      return { success: false, message: error.message }
    }

    return { success: true, operation: data[0] as Operation }
  } catch (error: any) {
    console.error("Грешка при ажурирању операције:", error)
    return { success: false, message: error.message }
  }
}

export async function deleteOperation(id: string) {
  try {
    const supabase = createServerSupabaseClient()

    // Провера да ли је Supabase клијент правилно иницијализован
    if (!supabase) {
      console.error("Supabase клијент није иницијализован")
      return { success: false, message: "Supabase клијент није иницијализован" }
    }

    const { error } = await supabase.from("operations").delete().eq("id", id)

    if (error) {
      console.error("Грешка при брисању операције:", error)
      return { success: false, message: error.message }
    }

    return { success: true }
  } catch (error: any) {
    console.error("Грешка при брисању операције:", error)
    return { success: false, message: error.message }
  }
}
