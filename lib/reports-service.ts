import { createServerSupabaseClient } from "./supabase"
import type { Report } from "@/types"

export async function getReports(): Promise<Report[]> {
  try {
    const supabase = createServerSupabaseClient()
    const { data, error } = await supabase.from("reports").select("*").order("created_at", { ascending: false })

    if (error) {
      console.error("Грешка при учитавању извештаја:", error)
      throw new Error(error.message)
    }

    return data || []
  } catch (error) {
    console.error("Грешка при учитавању извештаја:", error)
    throw error
  }
}

export async function getReportById(id: string): Promise<Report | null> {
  try {
    const supabase = createServerSupabaseClient()
    const { data, error } = await supabase.from("reports").select("*").eq("id", id).single()

    if (error) {
      console.error("Грешка при учитавању извештаја:", error)
      throw new Error(error.message)
    }

    return data
  } catch (error) {
    console.error("Грешка при учитавању извештаја:", error)
    return null
  }
}

export async function createReport(reportData: Omit<Report, "id" | "created_at" | "updated_at">): Promise<{
  success: boolean
  message: string
  report?: Report
}> {
  try {
    const supabase = createServerSupabaseClient()
    // Припремамо податке за слање - уклањамо undefined вредности
    const cleanData: any = {
      title: reportData.title,
      content: reportData.content,
      report_type: reportData.report_type,
      author_id: reportData.author_id,
    }

    // Додајемо operation_id само ако није undefined или празан string
    if (reportData.operation_id && reportData.operation_id.trim() !== "") {
      cleanData.operation_id = reportData.operation_id
    }

    const { data, error } = await supabase.from("reports").insert([cleanData]).select().single()

    if (error) {
      console.error("Грешка при креирању извештаја:", error)
      return {
        success: false,
        message: `Грешка при креирању извештаја: ${error.message}`,
      }
    }

    return {
      success: true,
      message: "Извештај је успешно креиран",
      report: data,
    }
  } catch (error: any) {
    console.error("Грешка при креирању извештаја:", error)
    return {
      success: false,
      message: `Грешка при креирању извештаја: ${error.message}`,
    }
  }
}

export async function updateReport(
  id: string,
  reportData: Partial<Omit<Report, "id" | "created_at" | "updated_at">>,
): Promise<{
  success: boolean
  message: string
  report?: Report
}> {
  try {
    const supabase = createServerSupabaseClient()
    // Припремамо податке за ажурирање
    const cleanData: any = { ...reportData }

    // Ако је operation_id празан string, постави на null
    if (cleanData.operation_id === "") {
      cleanData.operation_id = null
    }

    const { data, error } = await supabase.from("reports").update(cleanData).eq("id", id).select().single()

    if (error) {
      console.error("Грешка при ажурирању извештаја:", error)
      return {
        success: false,
        message: `Грешка при ажурирању извештаја: ${error.message}`,
      }
    }

    return {
      success: true,
      message: "Извештај је успешно ажуриран",
      report: data,
    }
  } catch (error: any) {
    console.error("Грешка при ажурирању извештаја:", error)
    return {
      success: false,
      message: `Грешка при ажурирању извештаја: ${error.message}`,
    }
  }
}

export async function deleteReport(id: string): Promise<{
  success: boolean
  message: string
}> {
  try {
    const supabase = createServerSupabaseClient()
    const { error } = await supabase.from("reports").delete().eq("id", id)

    if (error) {
      console.error("Грешка при брисању извештаја:", error)
      return {
        success: false,
        message: `Грешка при брисању извештаја: ${error.message}`,
      }
    }

    return {
      success: true,
      message: "Извештај је успешно обрисан",
    }
  } catch (error: any) {
    console.error("Грешка при брисању извештаја:", error)
    return {
      success: false,
      message: `Грешка при брисању извештаја: ${error.message}`,
    }
  }
}
