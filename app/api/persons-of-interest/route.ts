import { type NextRequest, NextResponse } from "next/server"
import { createServerSupabaseClient } from "@/lib/supabase"

export async function GET() {
  try {
    const supabase = createServerSupabaseClient()

    const { data, error } = await supabase
      .from("persons_of_interest")
      .select("*")
      .order("created_at", { ascending: false })

    if (error) {
      console.error("Error fetching persons of interest:", error)
      return NextResponse.json({ error: "Failed to fetch persons of interest" }, { status: 500 })
    }

    return NextResponse.json(data)
  } catch (error) {
    console.error("Error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const supabase = createServerSupabaseClient()

    const personData = {
      first_name: body.first_name,
      last_name: body.last_name,
      date_of_birth: body.date_of_birth,
      place_of_birth: body.place_of_birth,
      address: body.address,
      description: body.description,
      reason: body.reason,
      photo_url: body.photo_url,
      resolved: body.resolved || false,
      occupation: body.occupation,
      notes: body.notes,
      priority_level: body.priority_level || "medium",
    }

    const { data, error } = await supabase.from("persons_of_interest").insert([personData]).select().single()

    if (error) {
      console.error("Error creating person of interest:", error)
      return NextResponse.json({ error: "Failed to create person of interest" }, { status: 500 })
    }

    return NextResponse.json(data, { status: 201 })
  } catch (error) {
    console.error("Error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
