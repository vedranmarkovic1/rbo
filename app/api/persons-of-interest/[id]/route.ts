import { type NextRequest, NextResponse } from "next/server"
import { createServerSupabaseClient } from "@/lib/supabase"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const supabase = createServerSupabaseClient()

    const { data, error } = await supabase.from("persons_of_interest").select("*").eq("id", params.id).single()

    if (error) {
      console.error("Error fetching person of interest:", error)
      return NextResponse.json({ error: "Person of interest not found" }, { status: 404 })
    }

    return NextResponse.json(data)
  } catch (error) {
    console.error("Error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await request.json()
    const supabase = createServerSupabaseClient()

    const updateData = {
      first_name: body.first_name,
      last_name: body.last_name,
      date_of_birth: body.date_of_birth,
      place_of_birth: body.place_of_birth,
      address: body.address,
      description: body.description,
      reason: body.reason,
      photo_url: body.photo_url,
      resolved: body.resolved,
      occupation: body.occupation,
      notes: body.notes,
      priority_level: body.priority_level,
      updated_at: new Date().toISOString(),
    }

    const { data, error } = await supabase
      .from("persons_of_interest")
      .update(updateData)
      .eq("id", params.id)
      .select()
      .single()

    if (error) {
      console.error("Error updating person of interest:", error)
      return NextResponse.json({ error: "Failed to update person of interest" }, { status: 500 })
    }

    return NextResponse.json(data)
  } catch (error) {
    console.error("Error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const supabase = createServerSupabaseClient()

    const { error } = await supabase.from("persons_of_interest").delete().eq("id", params.id)

    if (error) {
      console.error("Error deleting person of interest:", error)
      return NextResponse.json({ error: "Failed to delete person of interest" }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
