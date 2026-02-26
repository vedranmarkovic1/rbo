import { createClient } from "@/lib/supabase"

export interface ActivityLog {
  id: string
  username: string
  action: string
  resource_type: string
  resource_id?: string
  details?: any
  created_at: string
}

export interface ActivityLogFilters {
  limit?: number
  offset?: number
  username?: string
  action?: string
  resource_type?: string
  date_from?: string
  date_to?: string
}

export async function logActivity(
  username: string,
  action: string,
  resourceType: string,
  resourceId?: string,
  details?: any,
) {
  try {
    const supabase = createClient()

    const { error } = await supabase.from("activity_log").insert({
      username,
      action,
      resource_type: resourceType,
      resource_id: resourceId,
      details,
      created_at: new Date().toISOString(),
    })

    if (error) {
      console.error("Грешка при логовању активности:", error)
    }
  } catch (error) {
    console.error("Грешка при логовању активности:", error)
  }
}

export async function getActivityLogs(filters: ActivityLogFilters = {}): Promise<ActivityLog[]> {
  try {
    const supabase = createClient()

    let query = supabase.from("activity_log").select("*").order("created_at", { ascending: false })

    if (filters.username) {
      query = query.ilike("username", `%${filters.username}%`)
    }

    if (filters.action) {
      query = query.eq("action", filters.action)
    }

    if (filters.resource_type) {
      query = query.eq("resource_type", filters.resource_type)
    }

    if (filters.date_from) {
      query = query.gte("created_at", filters.date_from)
    }

    if (filters.date_to) {
      query = query.lte("created_at", filters.date_to)
    }

    if (filters.limit) {
      query = query.limit(filters.limit)
    }

    if (filters.offset) {
      query = query.range(filters.offset, filters.offset + (filters.limit || 50) - 1)
    }

    const { data, error } = await query

    if (error) {
      console.error("Грешка при добављању историје активности:", error)
      return []
    }

    return data || []
  } catch (error) {
    console.error("Грешка при добављању историје активности:", error)
    return []
  }
}

export async function getActivityStats() {
  try {
    const supabase = createClient()

    const { data, error } = await supabase.from("activity_log").select("action, resource_type, created_at")

    if (error) {
      console.error("Грешка при добављању статистика:", error)
      return null
    }

    const actionStats: { [key: string]: number } = {}
    const resourceStats: { [key: string]: number } = {}

    data?.forEach((log) => {
      actionStats[log.action] = (actionStats[log.action] || 0) + 1
      resourceStats[log.resource_type] = (resourceStats[log.resource_type] || 0) + 1
    })

    return {
      totalActivities: data?.length || 0,
      actionStats,
      resourceStats,
    }
  } catch (error) {
    console.error("Грешка при добављању статистика:", error)
    return null
  }
}

export async function exportActivityLogs(format: "csv" | "excel" | "pdf" = "csv") {
  try {
    const logs = await getActivityLogs({ limit: 1000 })

    if (format === "csv") {
      const headers = ["Време", "Корисник", "Акција", "Ресурс", "ID ресурса", "Детаљи"]
      const csvContent = [
        headers.join(","),
        ...logs.map((log) =>
          [
            `"${new Date(log.created_at).toLocaleString("sr-RS")}"`,
            `"${log.username}"`,
            `"${log.action}"`,
            `"${log.resource_type}"`,
            `"${log.resource_id || ""}"`,
            `"${log.details ? JSON.stringify(log.details) : ""}"`,
          ].join(","),
        ),
      ].join("\n")

      return {
        success: true,
        data: csvContent,
        filename: `activity-log-${new Date().toISOString().split("T")[0]}.csv`,
        contentType: "text/csv;charset=utf-8;",
      }
    }

    return {
      success: false,
      message: "Формат није подржан",
    }
  } catch (error) {
    console.error("Грешка при извозу података:", error)
    return {
      success: false,
      message: "Грешка при извозу података",
    }
  }
}
