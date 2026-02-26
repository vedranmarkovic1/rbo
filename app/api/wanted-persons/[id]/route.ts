import { type NextRequest, NextResponse } from "next/server"
import { createServerSupabaseClient } from "@/lib/supabase"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const supabase = createServerSupabaseClient()

    const { data, error } = await supabase.from("wanted_persons").select("*").eq("id", params.id).single()

    if (error) {
      console.error("Error fetching wanted person:", error)
      return NextResponse.json({ error: "Failed to fetch wanted person" }, { status: 500 })
    }

    return NextResponse.json(data)
  } catch (error) {
    console.error("Error in wanted person GET API:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const supabase = createServerSupabaseClient()
    const body = await request.json()

    const { data, error } = await supabase
      .from("wanted_persons")
      .update({ ...body, updated_at: new Date().toISOString() })
      .eq("id", params.id)
      .select()
      .single()

    if (error) {
      console.error("Error updating wanted person:", error)
      return NextResponse.json({ error: "Failed to update wanted person" }, { status: 500 })
    }

    return NextResponse.json(data)
  } catch (error) {
    console.error("Error in wanted person PUT API:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const supabase = createServerSupabaseClient()

    const { error } = await supabase.from("wanted_persons").delete().eq("id", params.id)

    if (error) {
      console.error("Error deleting wanted person:", error)
      return NextResponse.json({ error: "Failed to delete wanted person" }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error in wanted person DELETE API:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
