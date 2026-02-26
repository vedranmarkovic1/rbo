import { createServerSupabaseClient } from "@/lib/supabase"

export type PersonRecord = {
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
  occupation?: string
  education?: string
  marital_status?: string
  created_at?: string
  updated_at?: string
}

export type PersonFilters = {
  search?: string
  gender?: string
  city?: string
  limit?: number
  offset?: number
}

export async function getPersonRecords(filters: PersonFilters = {}) {
  try {
    const supabase = createServerSupabaseClient()
    let query = supabase.from("persons_registry").select("*").order("last_name", { ascending: true })

    if (filters.search) {
      query = query.or(
        `first_name.ilike.%${filters.search}%,last_name.ilike.%${filters.search}%,id_card_number.ilike.%${filters.search}%,document_number.ilike.%${filters.search}%`,
      )
    }

    if (filters.gender) {
      query = query.eq("gender", filters.gender)
    }

    if (filters.city) {
      query = query.eq("city", filters.city)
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

    return data as PersonRecord[]
  } catch (error) {
    console.error("Грешка при учитавању регистра особа:", error)
    throw error
  }
}

export async function getPersonRecord(id: string) {
  try {
    const supabase = createServerSupabaseClient()
    const { data, error } = await supabase.from("persons_registry").select("*").eq("id", id).single()

    if (error) {
      console.error("Грешка при учитавању особе:", error)
      throw error
    }

    return data as PersonRecord
  } catch (error) {
    console.error("Грешка пр�� учитавању особе:", error)
    throw error
  }
}

export async function createPersonRecord(record: Omit<PersonRecord, "id" | "created_at" | "updated_at">) {
  try {
    const supabase = createServerSupabaseClient()
    const { data, error } = await supabase
      .from("persons_registry")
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

    return data as PersonRecord
  } catch (error) {
    console.error("Грешка при креирању особе:", error)
    throw error
  }
}

export async function updatePersonRecord(id: string, record: Partial<PersonRecord>) {
  try {
    const supabase = createServerSupabaseClient()
    const { data, error } = await supabase
      .from("persons_registry")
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

    return data as PersonRecord
  } catch (error) {
    console.error("Грешка при ажурирању особе:", error)
    throw error
  }
}

export async function deletePersonRecord(id: string) {
  try {
    const supabase = createServerSupabaseClient()
    const { error } = await supabase.from("persons_registry").delete().eq("id", id)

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

export async function getPersonStats() {
  try {
    const supabase = createServerSupabaseClient()
    const { data, error } = await supabase.from("persons_registry").select("gender, city, marital_status")

    if (error) {
      console.error("Грешка при учитавању статистика:", error)
      throw error
    }

    const genderStats = data.reduce((acc: any, record) => {
      acc[record.gender || "непознато"] = (acc[record.gender || "непознато"] || 0) + 1
      return acc
    }, {})

    const cityStats = data.reduce((acc: any, record) => {
      acc[record.city || "непознато"] = (acc[record.city || "непознато"] || 0) + 1
      return acc
    }, {})

    const maritalStats = data.reduce((acc: any, record) => {
      acc[record.marital_status || "непознато"] = (acc[record.marital_status || "непознато"] || 0) + 1
      return acc
    }, {})

    return {
      genderStats,
      cityStats,
      maritalStats,
      totalPersons: data.length,
    }
  } catch (error) {
    console.error("Грешка при учитавању статистика:", error)
    throw error
  }
}
