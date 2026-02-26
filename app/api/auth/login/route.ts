import { NextResponse } from "next/server"
import { createServerSupabaseClient } from "@/lib/supabase"
import { cookies } from "next/headers"

export async function POST(request: Request) {
  try {
    const { idCardNumber } = await request.json()
    const supabase = createServerSupabaseClient()

    // Проверавамо да ли постоји корисник са датим бројем легитимације
    const { data: user, error } = await supabase.from("users").select("*").eq("id_card_number", idCardNumber).single()

    if (error || !user) {
      return NextResponse.json(
        {
          success: false,
          message: "Неисправан број легитимације. Молимо проверите и покушајте поново.",
        },
        { status: 401 },
      )
    }

    // Постављамо сесију
    cookies().set("user_id", user.id, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 7, // 7 дана
      path: "/",
    })

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        id_card_number: user.id_card_number,
        name: user.name,
        rank: user.rank,
        email: user.email,
        is_admin: user.is_admin,
      },
    })
  } catch (error: any) {
    console.error("Грешка при пријави:", error)
    return NextResponse.json(
      {
        success: false,
        message: "Дошло је до грешке при пријави. Молимо покушајте поново.",
      },
      { status: 500 },
    )
  }
}
