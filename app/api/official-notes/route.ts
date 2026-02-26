import { type NextRequest, NextResponse } from "next/server"
import { getOfficialNotes, createOfficialNote } from "@/lib/official-notes-service"

export async function GET() {
  try {
    const notes = await getOfficialNotes()
    return NextResponse.json(notes)
  } catch (error) {
    console.error("Error fetching official notes:", error)
    return NextResponse.json({ error: "Failed to fetch official notes" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const note = await createOfficialNote(body)
    return NextResponse.json(note, { status: 201 })
  } catch (error) {
    console.error("Error creating official note:", error)
    return NextResponse.json({ error: "Failed to create official note" }, { status: 500 })
  }
}
