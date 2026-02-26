"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { ArrowLeft, User, FileText, Camera, Loader2 } from "lucide-react"
import Link from "next/link"
import { toast } from "sonner"

interface PersonOfInterest {
  id: string
  first_name: string
  last_name: string
  date_of_birth: string | null
  place_of_birth: string | null
  address: string | null
  description: string | null
  reason: string
  photo_url: string | null
  resolved: boolean
  occupation: string | null
  notes: string | null
  priority_level: string
  created_at: string
  updated_at: string
}

export default function EditPersonOfInterestPage({ params }: { params: { id: string } }) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [isLoadingData, setIsLoadingData] = useState(true)
  const [photoUrl, setPhotoUrl] = useState("")
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false)

  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    date_of_birth: "",
    place_of_birth: "",
    address: "",
    description: "",
    reason: "",
    resolved: false,
    occupation: "",
    notes: "",
    priority_level: "medium",
  })

  useEffect(() => {
    fetchPersonOfInterest()
  }, [params.id])

  const fetchPersonOfInterest = async () => {
    try {
      const response = await fetch(`/api/persons-of-interest/${params.id}`)
      if (response.ok) {
        const person: PersonOfInterest = await response.json()
        setFormData({
          first_name: person.first_name || "",
          last_name: person.last_name || "",
          date_of_birth: person.date_of_birth || "",
          place_of_birth: person.place_of_birth || "",
          address: person.address || "",
          description: person.description || "",
          reason: person.reason || "",
          resolved: person.resolved || false,
          occupation: person.occupation || "",
          notes: person.notes || "",
          priority_level: person.priority_level || "medium",
        })
        setPhotoUrl(person.photo_url || "")
      } else {
        toast.error("Грешка при учитавању података")
        router.push("/records/persons-of-interest")
      }
    } catch (error) {
      console.error("Error fetching person of interest:", error)
      toast.error("Грешка при учитавању података")
    } finally {
      setIsLoadingData(false)
    }
  }

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  const handlePhotoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    setIsUploadingPhoto(true)
    try {
      const formData = new FormData()
      formData.append("file", file)

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      })

      const result = await response.json()

      if (result.success) {
        setPhotoUrl(result.url)
        toast.success("Фотографија је успешно отпремљена")
      } else {
        toast.error("Грешка при отпремању фотографије: " + result.error)
      }
    } catch (error) {
      console.error("Photo upload error:", error)
      toast.error("Грешка при отпремању фотографије")
    } finally {
      setIsUploadingPhoto(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const response = await fetch(`/api/persons-of-interest/${params.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
          photo_url: photoUrl,
        }),
      })

      if (response.ok) {
        toast.success("Особа од интереса је успешно ажурирана")
        router.push("/records/persons-of-interest")
      } else {
        const error = await response.json()
        toast.error("Грешка при ажурирању особе од интереса: " + error.error)
      }
    } catch (error) {
      console.error("Error updating person of interest:", error)
      toast.error("Грешка при ажурирању особе од интереса")
    } finally {
      setIsLoading(false)
    }
  }

  if (isLoadingData) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-2">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
          <span className="text-slate-600 font-medium">Учитавање података...</span>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4">
      <div className="container mx-auto max-w-4xl">
        {/* Header Sekcija */}
        <div className="flex items-center gap-4 mb-8">
          <Button variant="outline" size="sm" asChild className="bg-white border-slate-200 text-slate-600 hover:bg-slate-50">
            <Link href="/records/persons-of-interest">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Назад
            </Link>
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Измени особу од интереса</h1>
            <p className="text-slate-500">Ажурирајте податке и детаље профила</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Основни подаци */}
          <Card className="bg-white border-slate-200 shadow-sm">
            <CardHeader className="border-b border-slate-50">
              <CardTitle className="flex items-center space-x-2 text-slate-800">
                <User className="h-5 w-5 text-blue-600" />
                <span>Основни подаци</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="first_name" className="text-slate-700">Име *</Label>
                  <Input
                    id="first_name"
                    className="bg-white border-slate-200 focus:border-blue-400"
                    value={formData.first_name}
                    onChange={(e) => handleInputChange("first_name", e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="last_name" className="text-slate-700">Презиме *</Label>
                  <Input
                    id="last_name"
                    className="bg-white border-slate-200 focus:border-blue-400"
                    value={formData.last_name}
                    onChange={(e) => handleInputChange("last_name", e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="date_of_birth" className="text-slate-700">Датум рођења</Label>
                  <Input
                    id="date_of_birth"
                    type="date"
                    className="bg-white border-slate-200"
                    value={formData.date_of_birth}
                    onChange={(e) => handleInputChange("date_of_birth", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="place_of_birth" className="text-slate-700">Место рођења</Label>
                  <Input
                    id="place_of_birth"
                    className="bg-white border-slate-200"
                    value={formData.place_of_birth}
                    onChange={(e) => handleInputChange("place_of_birth", e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="occupation" className="text-slate-700">Занимање</Label>
                  <Input
                    id="occupation"
                    className="bg-white border-slate-200"
                    value={formData.occupation}
                    onChange={(e) => handleInputChange("occupation", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="address" className="text-slate-700">Адреса</Label>
                  <Input
                    id="address"
                    className="bg-white border-slate-200"
                    value={formData.address}
                    onChange={(e) => handleInputChange("address", e.target.value)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Фотографија */}
          <Card className="bg-white border-slate-200 shadow-sm">
            <CardHeader className="border-b border-slate-50">
              <CardTitle className="flex items-center space-x-2 text-slate-800">
                <Camera className="h-5 w-5 text-blue-600" />
                <span>Фотографија</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-6">
              <div className="flex flex-col md:flex-row gap-6 items-start">
                <div className="flex-1 space-y-2 w-full">
                  <Label htmlFor="photo" className="text-slate-700">Промени фотографију</Label>
                  <div className="flex items-center space-x-4">
                    <Input
                      id="photo"
                      type="file"
                      accept="image/*"
                      className="bg-white border-slate-200 file:bg-slate-100 file:text-slate-700 file:border-0"
                      onChange={handlePhotoUpload}
                      disabled={isUploadingPhoto}
                    />
                    {isUploadingPhoto && (
                      <div className="flex items-center space-x-2 shrink-0 text-blue-600">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span className="text-sm font-medium">Отпремање...</span>
                      </div>
                    )}
                  </div>
                </div>
                
                {photoUrl && (
                  <div className="relative group shrink-0">
                    <img
                      src={photoUrl || "/placeholder.svg"}
                      alt="Профилна слика"
                      className="w-32 h-40 object-cover rounded-lg border-2 border-slate-100 shadow-sm"
                    />
                    <div className="absolute inset-0 bg-black/5 rounded-lg pointer-events-none" />
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Детаљи и статус */}
          <Card className="bg-white border-slate-200 shadow-sm">
            <CardHeader className="border-b border-slate-50">
              <CardTitle className="flex items-center space-x-2 text-slate-800">
                <FileText className="h-5 w-5 text-blue-600" />
                <span>Оперативни подаци</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6 pt-6">
              <div className="space-y-2">
                <Label htmlFor="reason" className="text-slate-700 font-semibold">Разлог интересовања *</Label>
                <Textarea
                  id="reason"
                  className="bg-white border-slate-200 min-h-[100px]"
                  value={formData.reason}
                  onChange={(e) => handleInputChange("reason", e.target.value)}
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="description" className="text-slate-700">Физички опис</Label>
                  <Textarea
                    id="description"
                    className="bg-white border-slate-200"
                    value={formData.description}
                    onChange={(e) => handleInputChange("description", e.target.value)}
                    rows={4}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="notes" className="text-slate-700">Интерне напомене</Label>
                  <Textarea
                    id="notes"
                    className="bg-white border-slate-200"
                    value={formData.notes}
                    onChange={(e) => handleInputChange("notes", e.target.value)}
                    rows={4}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-end">
                <div className="space-y-2">
                  <Label htmlFor="priority_level" className="text-slate-700 font-semibold">Ниво приоритета</Label>
                  <Select
                    value={formData.priority_level}
                    onValueChange={(value) => handleInputChange("priority_level", value)}
                  >
                    <SelectTrigger className="bg-white border-slate-200">
                      <SelectValue placeholder="Одаберите приоритет" />
                    </SelectTrigger>
                    <SelectContent className="bg-white">
                      <SelectItem value="low" className="text-green-600 font-medium">Низак</SelectItem>
                      <SelectItem value="medium" className="text-yellow-600 font-medium">Средњи</SelectItem>
                      <SelectItem value="high" className="text-red-600 font-medium">Висок</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center space-x-3 p-3 bg-slate-50 rounded-lg border border-slate-200">
                  <Checkbox
                    id="resolved"
                    className="data-[state=checked]:bg-blue-600"
                    checked={formData.resolved}
                    onCheckedChange={(checked) => handleInputChange("resolved", checked as boolean)}
                  />
                  <div className="grid gap-1.5 leading-none">
                    <Label htmlFor="resolved" className="text-sm font-bold text-slate-800 cursor-pointer">
                      Случај решен
                    </Label>
                    <p className="text-xs text-slate-500">Означите ако особа више није под оперативним надзором</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Footer sa akcijama */}
          <div className="flex items-center justify-end gap-4 pt-4">
            <Button type="button" variant="ghost" asChild className="text-slate-500 hover:text-slate-800">
              <Link href="/records/persons-of-interest">Откажи</Link>
            </Button>
            <Button 
              type="submit" 
              disabled={isLoading} 
              className="bg-blue-600 hover:bg-blue-700 text-white px-10 shadow-md shadow-blue-100"
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Чување...
                </>
              ) : (
                "Сачувај измене"
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
