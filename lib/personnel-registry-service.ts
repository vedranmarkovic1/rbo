import { createServerSupabaseClient } from "./supabase"

export type PersonnelRecord = {
  id: string
  first_name: string
  last_name: string
  middle_name?: string
  id_card_number?: string
  gender?: "мушки" | "женски"
  date_of_birth?: string
  place_of_birth?: string
  citizenship?: string
  address?: string
  city?: string
  postal_code?: string
  phone?: string
  email?: string
  document_number?: string
  document_issue_date?: string
  document_issue_place?: string
  document_expiry_date?: string
  photo_url?: string
  job_position?: string
  rank?: string
  status?: "активан" | "неактиван" | "пензионисан" | "отпуштен"
  unit_department?: string
  employment_date?: string
  education?: string
  created_at?: string
  updated_at?: string
}

export type PersonnelFilters = {
  search?: string
  status?: string
  unit_department?: string
  rank?: string
  limit?: number
  offset?: number
}

export async function getPersonnelRecords(filters: PersonnelFilters = {}) {
  try {
    const supabase = createServerSupabaseClient()
    let query = supabase.from("personnel_registry").select("*").order("last_name", { ascending: true })

    if (filters.search) {
      query = query.or(
        `first_name.ilike.%${filters.search}%,last_name.ilike.%${filters.search}%,id_card_number.ilike.%${filters.search}%`,
      )
    }

    if (filters.status) {
      query = query.eq("status", filters.status)
    }

    if (filters.unit_department) {
      query = query.eq("unit_department", filters.unit_department)
    }

    if (filters.rank) {
      query = query.eq("rank", filters.rank)
    }

    if (filters.limit) {
      query = query.limit(filters.limit)
    }

    if (filters.offset) {
      query = query.range(filters.offset, filters.offset + (filters.limit || 50) - 1)
    }

    const { data, error } = await query

    if (error) {
      console.error("Грешка при учитавању регистра особа:", error)
      throw error
    }

    return data as PersonnelRecord[]
  } catch (error) {
    console.error("Грешка при учитавању регистра особа:", error)
    throw error
  }
}

export async function getPersonnelRecord(id: string) {
  try {
    const supabase = createServerSupabaseClient()
    const { data, error } = await supabase.from("personnel_registry").select("*").eq("id", id).single()

    if (error) {
      console.error("Грешка при учитавању особе:", error)
      throw error
    }

    return data as PersonnelRecord
  } catch (error) {
    console.error("Грешка при учитавању особе:", error)
    throw error
  }
}

export async function createPersonnelRecord(record: Omit<PersonnelRecord, "id" | "created_at" | "updated_at">) {
  try {
    const supabase = createServerSupabaseClient()
    const { data, error } = await supabase
      .from("personnel_registry")
      .insert({
        ...record,
        updated_at: new Date().toISOString(),
      })
      .select()
      .single()

    if (error) {
      console.error("Грешка при креирању особе:", error)
      throw error
    }

    return data as PersonnelRecord
  } catch (error) {
    console.error("Грешка при креирању особе:", error)
    throw error
  }
}

export async function updatePersonnelRecord(id: string, record: Partial<PersonnelRecord>) {
  try {
    const supabase = createServerSupabaseClient()
    const { data, error } = await supabase
      .from("personnel_registry")
      .update({
        ...record,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select()
      .single()

    if (error) {
      console.error("Грешка при ажурирању особе:", error)
      throw error
    }

    return data as PersonnelRecord
  } catch (error) {
    console.error("Грешка при ажурирању особе:", error)
    throw error
  }
}

export async function deletePersonnelRecord(id: string) {
  try {
    const supabase = createServerSupabaseClient()
    const { error } = await supabase.from("personnel_registry").delete().eq("id", id)

    if (error) {
      console.error("Грешка при брисању особе:", error)
      throw error
    }

    return true
  } catch (error) {
    console.error("Грешка при брисању особе:", error)
    throw error
  }
}

export async function getPersonnelStats() {
  try {
    const supabase = createServerSupabaseClient()
    const { data, error } = await supabase.from("personnel_registry").select("status, unit_department, rank")

    if (error) {
      console.error("Грешка при учитавању статистика:", error)
      throw error
    }

    const statusStats = data.reduce((acc: any, record) => {
      acc[record.status || "непознато"] = (acc[record.status || "непознато"] || 0) + 1
      return acc
    }, {})

    const unitStats = data.reduce((acc: any, record) => {
      acc[record.unit_department || "непознато"] = (acc[record.unit_department || "непознато"] || 0) + 1
      return acc
    }, {})

    const rankStats = data.reduce((acc: any, record) => {
      acc[record.rank || "непознато"] = (acc[record.rank || "непознато"] || 0) + 1
      return acc
    }, {})

    return {
      statusStats,
      unitStats,
      rankStats,
      totalPersonnel: data.length,
    }
  } catch (error) {
    console.error("Грешка при учитавању статистика:", error)
    throw error
  }
}
