import { NextResponse } from "next/server"
import { changePassword } from "@/lib/auth"

export async function POST(request: Request) {
  try {
    const { userId, currentPassword, newPassword } = await request.json()

    if (!userId || !currentPassword || !newPassword) {
      return NextResponse.json({ success: false, message: "Недостају потребни подаци" }, { status: 400 })
    }

    const result = await changePassword(userId, currentPassword, newPassword)

    if (result.success) {
      return NextResponse.json({ success: true, message: result.message })
    } else {
      return NextResponse.json({ success: false, message: result.message }, { status: 400 })
    }
  } catch (error) {
    console.error("Грешка при промени лозинке:", error)
    return NextResponse.json({ success: false, message: "Дошло је до грешке при промени лозинке" }, { status: 500 })
  }
}
