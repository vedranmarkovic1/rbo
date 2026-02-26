import { createServerSupabaseClient } from "./supabase"
import type { OfficialNote } from "@/types"

export async function getOfficialNotes(): Promise<OfficialNote[]> {
  const supabase = createServerSupabaseClient()

  if (!supabase) {
    console.warn("Supabase client not available")
    return []
  }

  try {
    const { data, error } = await supabase
      .from("official_notes")
      .select(`
        *,
        author:users!official_notes_author_id_fkey (
          id,
          name,
          rank,
          id_card_number
        )
      `)
      .order("created_at", { ascending: false })

    if (error) {
      console.error("Error fetching official notes:", error)
      throw error
    }

    return data || []
  } catch (error) {
    console.error("Error fetching official notes:", error)
    throw error
  }
}

export async function getOfficialNoteById(id: string): Promise<OfficialNote | null> {
  const supabase = createServerSupabaseClient()

  if (!supabase) {
    console.warn("Supabase client not available")
    return null
  }

  try {
    const { data, error } = await supabase
      .from("official_notes")
      .select(`
        *,
        author:users!official_notes_author_id_fkey (
          id,
          name,
          rank,
          id_card_number
        )
      `)
      .eq("id", id)
      .single()

    if (error) {
      console.error("Error fetching official note:", error)
      throw error
    }

    return data
  } catch (error) {
    console.error("Error fetching official note:", error)
    throw error
  }
}

export async function createOfficialNote(
  note: Omit<OfficialNote, "id" | "created_at" | "updated_at">,
): Promise<OfficialNote> {
  const supabase = createServerSupabaseClient()

  if (!supabase) {
    throw new Error("Supabase client not available")
  }

  try {
    const { data, error } = await supabase
      .from("official_notes")
      .insert([
        {
          title: note.title,
          content: note.content,
          author_id: note.author_id,
        },
      ])
      .select(`
        *,
        author:users!official_notes_author_id_fkey (
          id,
          name,
          rank,
          id_card_number
        )
      `)
      .single()

    if (error) {
      console.error("Error creating official note:", error)
      throw error
    }

    return data
  } catch (error) {
    console.error("Error creating official note:", error)
    throw error
  }
}

export async function updateOfficialNote(id: string, updates: Partial<OfficialNote>): Promise<OfficialNote> {
  const supabase = createServerSupabaseClient()

  if (!supabase) {
    throw new Error("Supabase client not available")
  }

  try {
    const { data, error } = await supabase
      .from("official_notes")
      .update({
        title: updates.title,
        content: updates.content,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select(`
        *,
        author:users!official_notes_author_id_fkey (
          id,
          name,
          rank,
          id_card_number
        )
      `)
      .single()

    if (error) {
      console.error("Error updating official note:", error)
      throw error
    }

    return data
  } catch (error) {
    console.error("Error updating official note:", error)
    throw error
  }
}

export async function deleteOfficialNote(id: string): Promise<void> {
  const supabase = createServerSupabaseClient()

  if (!supabase) {
    throw new Error("Supabase client not available")
  }

  try {
    const { error } = await supabase.from("official_notes").delete().eq("id", id)

    if (error) {
      console.error("Error deleting official note:", error)
      throw error
    }
  } catch (error) {
    console.error("Error deleting official note:", error)
    throw error
  }
}
