"use server"

import { createServerSupabaseClient } from "./supabase"
import type { Notification } from "@/types"
import { validate as isUuid } from "uuid"

export async function getNotifications(userId?: string) {
  const supabase = createServerSupabaseClient()

  try {
    let query = supabase.from("notifications").select("*").order("created_at", { ascending: false })

    // Проверавамо да ли је userId валидан UUID и да ли постоји
    if (userId && isUuid(userId)) {
      query = query.eq("user_id", userId)
    } else if (userId) {
      // Ако није UUID, али постоји, добављамо обавештења за све кориснике
      console.log("Корисник нема валидан UUID, приказујемо сва обавештења")
    }

    const { data, error } = await query

    if (error) {
      console.error("Грешка при добављању обавештења:", error)
      return []
    }

    return data as Notification[]
  } catch (error) {
    console.error("Грешка при добављању обавештења:", error)
    return []
  }
}

export async function getNotificationById(id: string) {
  const supabase = createServerSupabaseClient()

  try {
    // Проверавамо да ли је id валидан UUID
    if (!isUuid(id)) {
      console.error("Невалидан UUID за обавештење:", id)
      return null
    }

    const { data, error } = await supabase.from("notifications").select("*").eq("id", id).single()

    if (error) {
      console.error("Грешка при добављању обавештења:", error)
      return null
    }

    return data as Notification
  } catch (error) {
    console.error("Грешка при добављању обавештења:", error)
    return null
  }
}

export async function createNotification(notificationData: Omit<Notification, "id" | "created_at">) {
  const supabase = createServerSupabaseClient()

  try {
    // Креирамо копију података да не бисмо мењали оригинални објекат
    const dataToInsert = { ...notificationData }

    // Ако је user_id празан стринг или "all", поставимо га на null
    if (!dataToInsert.user_id || dataToInsert.user_id === "all") {
      dataToInsert.user_id = null
    } else if (dataToInsert.user_id && !isUuid(dataToInsert.user_id)) {
      // Ако user_id није валидан UUID, поставимо га на null
      console.warn("Невалидан UUID за корисника:", dataToInsert.user_id)
      dataToInsert.user_id = null
    }

    const { data, error } = await supabase.from("notifications").insert([dataToInsert]).select()

    if (error) {
      console.error("Грешка при креирању обавештења:", error)
      return { success: false, message: error.message }
    }

    return { success: true, notification: data[0] as Notification }
  } catch (error: any) {
    console.error("Грешка при креирању обавештења:", error)
    return { success: false, message: error.message }
  }
}

export async function markNotificationAsRead(id: string) {
  const supabase = createServerSupabaseClient()

  try {
    // Проверавамо да ли је id валидан UUID
    if (!isUuid(id)) {
      console.error("Невалидан UUID за обавештење:", id)
      return { success: false, message: "Невалидан ID обавештења" }
    }

    const { data, error } = await supabase.from("notifications").update({ is_read: true }).eq("id", id).select()

    if (error) {
      console.error("Грешка при означавању обавештења као прочитаног:", error)
      return { success: false, message: error.message }
    }

    return { success: true, notification: data[0] as Notification }
  } catch (error: any) {
    console.error("Грешка при означавању обавештења као прочитаног:", error)
    return { success: false, message: error.message }
  }
}

export async function deleteNotification(id: string) {
  const supabase = createServerSupabaseClient()

  try {
    // Проверавамо да ли је id валидан UUID
    if (!isUuid(id)) {
      console.error("Невалидан UUID за обавештење:", id)
      return { success: false, message: "Невалидан ID обавештења" }
    }

    const { error } = await supabase.from("notifications").delete().eq("id", id)

    if (error) {
      console.error("Грешка при брисању обавештења:", error)
      return { success: false, message: error.message }
    }

    return { success: true }
  } catch (error: any) {
    console.error("Грешка при брисању обавештења:", error)
    return { success: false, message: error.message }
  }
}
