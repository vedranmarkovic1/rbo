export interface PersonOfInterest {
  id: string
  first_name: string
  last_name: string
  date_of_birth?: string
  place_of_birth?: string
  nationality?: string
  id_number?: string
  reason: string
  description?: string
  last_known_address?: string
  occupation?: string
  status: "active" | "inactive" | "resolved"
  priority_level: "low" | "medium" | "high"
  notes?: string
  photo_url?: string
  created_at: string
  updated_at: string
}

export async function getPersonsOfInterest(): Promise<PersonOfInterest[]> {
  try {
    const response = await fetch("/api/persons-of-interest")
    if (!response.ok) {
      throw new Error("Failed to fetch persons of interest")
    }
    return await response.json()
  } catch (error) {
    console.error("Error fetching persons of interest:", error)
    throw error
  }
}

export async function getPersonOfInterestById(id: string): Promise<PersonOfInterest | null> {
  try {
    const response = await fetch(`/api/persons-of-interest/${id}`)
    if (!response.ok) {
      throw new Error("Failed to fetch person of interest")
    }
    return await response.json()
  } catch (error) {
    console.error("Error fetching person of interest:", error)
    throw error
  }
}

export async function createPersonOfInterest(
  person: Omit<PersonOfInterest, "id" | "created_at" | "updated_at">,
): Promise<{ success: boolean; data?: PersonOfInterest; message?: string }> {
  try {
    const response = await fetch("/api/persons-of-interest", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(person),
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.error || "Failed to create person of interest")
    }

    const data = await response.json()
    return { success: true, data }
  } catch (error: any) {
    console.error("Error creating person of interest:", error)
    return { success: false, message: error.message }
  }
}

export async function updatePersonOfInterest(
  id: string,
  updates: Partial<PersonOfInterest>,
): Promise<{ success: boolean; data?: PersonOfInterest; message?: string }> {
  try {
    const response = await fetch(`/api/persons-of-interest/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(updates),
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.error || "Failed to update person of interest")
    }

    const data = await response.json()
    return { success: true, data }
  } catch (error: any) {
    console.error("Error updating person of interest:", error)
    return { success: false, message: error.message }
  }
}

export async function deletePersonOfInterest(id: string): Promise<{ success: boolean; message?: string }> {
  try {
    const response = await fetch(`/api/persons-of-interest/${id}`, {
      method: "DELETE",
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.error || "Failed to delete person of interest")
    }

    return { success: true }
  } catch (error: any) {
    console.error("Error deleting person of interest:", error)
    return { success: false, message: error.message }
  }
}

export async function uploadPhoto(file: File): Promise<{ success: boolean; url?: string; message?: string }> {
  try {
    const formData = new FormData()
    formData.append("file", file)

    const response = await fetch("/api/upload", {
      method: "POST",
      body: formData,
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.error || "Failed to upload photo")
    }

    const data = await response.json()
    return { success: true, url: data.url }
  } catch (error: any) {
    console.error("Error uploading photo:", error)
    return { success: false, message: error.message }
  }
}
