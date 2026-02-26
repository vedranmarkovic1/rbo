export interface WantedPerson {
  id: string
  first_name: string
  last_name: string
  date_of_birth: string
  place_of_birth: string
  nationality: string
  height: number
  weight: number
  eye_color: string
  hair_color: string
  distinguishing_marks: string
  last_known_address: string
  charges: string
  reward_amount: number
  danger_level: "low" | "medium" | "high"
  status: "active" | "captured" | "inactive"
  photo_url?: string
  created_at: string
  updated_at: string
}

export async function getWantedPersons(): Promise<WantedPerson[]> {
  try {
    const response = await fetch("/api/wanted-persons")
    if (!response.ok) {
      throw new Error("Failed to fetch wanted persons")
    }
    return await response.json()
  } catch (error) {
    console.error("Error fetching wanted persons:", error)
    throw error
  }
}

export async function getWantedPersonById(id: string): Promise<WantedPerson | null> {
  try {
    const response = await fetch(`/api/wanted-persons/${id}`)
    if (!response.ok) {
      throw new Error("Failed to fetch wanted person")
    }
    return await response.json()
  } catch (error) {
    console.error("Error fetching wanted person:", error)
    throw error
  }
}

export async function createWantedPerson(
  person: Omit<WantedPerson, "id" | "created_at" | "updated_at">,
): Promise<{ success: boolean; data?: WantedPerson; message?: string }> {
  try {
    const response = await fetch("/api/wanted-persons", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(person),
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.error || "Failed to create wanted person")
    }

    const data = await response.json()
    return { success: true, data }
  } catch (error: any) {
    console.error("Error creating wanted person:", error)
    return { success: false, message: error.message }
  }
}

export async function updateWantedPerson(
  id: string,
  updates: Partial<WantedPerson>,
): Promise<{ success: boolean; data?: WantedPerson; message?: string }> {
  try {
    const response = await fetch(`/api/wanted-persons/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(updates),
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.error || "Failed to update wanted person")
    }

    const data = await response.json()
    return { success: true, data }
  } catch (error: any) {
    console.error("Error updating wanted person:", error)
    return { success: false, message: error.message }
  }
}

export async function deleteWantedPerson(id: string): Promise<{ success: boolean; message?: string }> {
  try {
    const response = await fetch(`/api/wanted-persons/${id}`, {
      method: "DELETE",
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.error || "Failed to delete wanted person")
    }

    return { success: true }
  } catch (error: any) {
    console.error("Error deleting wanted person:", error)
    return { success: false, message: error.message }
  }
}

export async function uploadWantedPersonPhoto(
  file: File,
  personId: string,
): Promise<{ success: boolean; url?: string; message?: string }> {
  try {
    const formData = new FormData()
    formData.append("file", file)
    formData.append("personId", personId)

    const response = await fetch("/api/wanted-persons/upload", {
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
