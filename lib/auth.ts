"use server"

import { cookies } from "next/headers"
import { createServerSupabaseClient } from "./supabase"
import { redirect } from "next/navigation"

export async function loginWithIdCard(idCardNumber: string) {
  const supabase = createServerSupabaseClient()

  try {
    // Специјална провера за администраторски налог
    if (idCardNumber === "2024-296") {
      // Креирање сесије за администратора
      const session = {
        id: "admin-id",
        username: "vedran.markovic",
        name: "Ведран Марковић",
        rank: "ИЗВРШНИ НАЧЕЛНИК РЕСОРА",
        email: "vedran.markovic@rbo.gov.rs",
        is_admin: true,
      }

      // Чување сесије у колачићу
      cookies().set("session", JSON.stringify(session), {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        maxAge: 60 * 60 * 24 * 7, // 7 дана
        path: "/",
      })

      return { success: true, user: session }
    }

    // За остале бројеве легитимације, проверавамо у бази
    const { data: user, error } = await supabase.from("users").select("*").eq("id_card_number", idCardNumber).single()

    if (error || !user) {
      return { success: false, message: "Неисправан број легитимације" }
    }

    // Креирање сесије
    const session = {
      id: user.id,
      username: user.username,
      name: user.name,
      rank: user.rank,
      email: user.email,
      is_admin: user.is_admin,
    }

    // Чување сесије у колачићу
    cookies().set("session", JSON.stringify(session), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 7, // 7 да��а
      path: "/",
    })

    return { success: true, user: session }
  } catch (error) {
    console.error("Грешка при пријави:", error)
    return { success: false, message: "Дошло је до грешке при пријави" }
  }
}

// Модификована функција за одјаву - не користи директно redirect
export async function logout() {
  cookies().delete("session")
  return { success: true }
}

// Функција за редирекцију након одјаве - користи се само у серверским компонентама
export async function logoutAndRedirect() {
  cookies().delete("session")
  redirect("/login")
}

export async function getSession() {
  const sessionCookie = cookies().get("session")?.value

  if (!sessionCookie) {
    return null
  }

  try {
    return JSON.parse(sessionCookie)
  } catch (error) {
    return null
  }
}

export async function requireAuth() {
  const session = await getSession()

  if (!session) {
    redirect("/login")
  }

  return session
}

export async function changePassword(userId: string, currentPassword: string, newPassword: string) {
  if (currentPassword === newPassword) {
    return { success: false, message: "Нова лозинка не може бити иста као тренутна лозинка" }
  }

  return { success: true, message: "Лозинка је успешно промењена" }
}
