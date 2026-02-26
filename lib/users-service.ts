"use server"

import { createServerSupabaseClient } from "./supabase"
import type { User } from "@/types"

export async function getUsers() {
  const supabase = createServerSupabaseClient()

  try {
    const { data, error } = await supabase.from("users").select("*").order("name")

    if (error) {
      console.error("Грешка при добављању корисника:", error)
      return []
    }

    return data as User[]
  } catch (error) {
    console.error("Грешка при добављању корисника:", error)
    return []
  }
}

export async function getUserById(id: string) {
  const supabase = createServerSupabaseClient()

  try {
    const { data, error } = await supabase.from("users").select("*").eq("id", id).single()

    if (error) {
      console.error("Грешка при добављању корисника:", error)
      return null
    }

    return data as User
  } catch (error) {
    console.error("Грешка при добављању корисника:", error)
    return null
  }
}

export async function getUserByIdCardNumber(idCardNumber: string) {
  const supabase = createServerSupabaseClient()

  try {
    const { data, error } = await supabase.from("users").select("*").eq("id_card_number", idCardNumber).single()

    if (error) {
      console.error("Грешка при добављању корисника по броју легитимације:", error)
      return null
    }

    return data as User
  } catch (error) {
    console.error("Грешка при добављању корисника по броју легитимације:", error)
    return null
  }
}

export async function checkIdCardExists(idCardNumber: string): Promise<boolean> {
  const supabase = createServerSupabaseClient()

  try {
    const { data, error } = await supabase
      .from("users")
      .select("id_card_number")
      .eq("id_card_number", idCardNumber)
      .single()

    if (error && error.code !== "PGRST116") {
      // PGRST116 је код за "Није пронађен ниједан ред"
      console.error("Грешка при провери броја легитимације:", error)
      return false
    }

    return !!data // Враћа true ако постоји корисник са тим бројем легитимације
  } catch (error) {
    console.error("Грешка при провери броја легитимације:", error)
    return false
  }
}

export async function createUser(userData: Omit<User, "id" | "created_at" | "updated_at">) {
  const supabase = createServerSupabaseClient()

  try {
    // Прво проверавамо да ли број легитимације већ постоји
    if (userData.id_card_number) {
      const idCardExists = await checkIdCardExists(userData.id_card_number)
      if (idCardExists) {
        return {
          success: false,
          message: `Број легитимације "${userData.id_card_number}" већ постоји. Молимо унесите други број легитимације.`,
        }
      }
    }

    // Креирамо корисничко име на основу имена и презимена ако није дато
    if (!userData.username) {
      const nameParts = userData.name.toLowerCase().split(" ")
      if (nameParts.length >= 2) {
        userData.username = `${nameParts[0]}.${nameParts[nameParts.length - 1]}`
      } else {
        userData.username = nameParts[0]
      }
    }

    // Постављамо подразумевану лозинку ако није дата
    if (!userData.password) {
      userData.password = "password123" // У продукцији би требало генерисати јаку лозинку
    }

    const { data, error } = await supabase
      .from("users")
      .insert([
        {
          username: userData.username,
          password: userData.password,
          name: userData.name,
          rank: userData.rank,
          email: userData.email,
          is_admin: userData.is_admin,
          id_card_number: userData.id_card_number,
        },
      ])
      .select()

    if (error) {
      console.error("Грешка при креирању корисника:", error)
      return { success: false, message: error.message }
    }

    return { success: true, user: data[0] as User }
  } catch (error: any) {
    console.error("Грешка при креирању корисника:", error)
    return { success: false, message: error.message }
  }
}

export async function updateUser(id: string, userData: Partial<Omit<User, "id" | "created_at" | "updated_at">>) {
  const supabase = createServerSupabaseClient()

  try {
    // Ако се мења број легитимације, проверавамо да ли већ постоји
    if (userData.id_card_number) {
      const { data: existingUser } = await supabase
        .from("users")
        .select("id_card_number")
        .eq("id_card_number", userData.id_card_number)
        .neq("id", id) // Искључујемо тренутног корисника из провере
        .single()

      if (existingUser) {
        return {
          success: false,
          message: `Број легитимације "${userData.id_card_number}" већ постоји. Молимо унесите други број легитимације.`,
        }
      }
    }

    const { data, error } = await supabase
      .from("users")
      .update({
        ...userData,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select()

    if (error) {
      console.error("Грешка при ажурирању корисника:", error)
      return { success: false, message: error.message }
    }

    return { success: true, user: data[0] as User }
  } catch (error: any) {
    console.error("Грешка при ажурирању корисника:", error)
    return { success: false, message: error.message }
  }
}

export async function deleteUser(id: string) {
  const supabase = createServerSupabaseClient()

  try {
    const { error } = await supabase.from("users").delete().eq("id", id)

    if (error) {
      console.error("Грешка при брисању корисника:", error)
      return { success: false, message: error.message }
    }

    return { success: true }
  } catch (error: any) {
    console.error("Грешка при брисању корисника:", error)
    return { success: false, message: error.message }
  }
}
