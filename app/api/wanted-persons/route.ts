import { type NextRequest, NextResponse } from "next/server"
import { createServerSupabaseClient } from "@/lib/supabase"

export async function GET() {
  try {
    const supabase = createServerSupabaseClient()

    const { data, error } = await supabase.from("wanted_persons").select("*").order("created_at", { ascending: false })

    if (error) {
      console.error("Error fetching wanted persons:", error)
      return NextResponse.json({ error: "Failed to fetch wanted persons" }, { status: 500 })
    }

    return NextResponse.json(data || [])
  } catch (error) {
    console.error("Error in wanted persons API:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = createServerSupabaseClient()
    const body = await request.json()

    const { data, error } = await supabase.from("wanted_persons").insert(body).select().single()

    if (error) {
      console.error("Error creating wanted person:", error)
      return NextResponse.json({ error: "Failed to create wanted person" }, { status: 500 })
    }

    return NextResponse.json(data)
  } catch (error) {
    console.error("Error in wanted persons POST API:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
