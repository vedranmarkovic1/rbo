import { type NextRequest, NextResponse } from "next/server"
import { getOfficialNoteById, updateOfficialNote, deleteOfficialNote } from "@/lib/official-notes-service"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const note = await getOfficialNoteById(params.id)
    if (!note) {
      return NextResponse.json({ error: "Official note not found" }, { status: 404 })
    }
    return NextResponse.json(note)
  } catch (error) {
    console.error("Error fetching official note:", error)
    return NextResponse.json({ error: "Failed to fetch official note" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await request.json()
    const note = await updateOfficialNote(params.id, body)
    return NextResponse.json(note)
  } catch (error) {
    console.error("Error updating official note:", error)
    return NextResponse.json({ error: "Failed to update official note" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await deleteOfficialNote(params.id)
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error deleting official note:", error)
    return NextResponse.json({ error: "Failed to delete official note" }, { status: 500 })
  }
}
