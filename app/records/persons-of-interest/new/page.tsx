"use client"

import type React from "react"
import { useState, useRef } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { ArrowLeft, User, Camera, Building2, ShieldAlert, Trash2, Loader2, Upload } from "lucide-react"
import Link from "next/link"
import { toast } from "sonner"

export default function NovaOsobaOdInteresaPage() {
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [isLoading, setIsLoading] = useState(false)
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

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  const handlePhotoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) {
      console.log("[v0] No file selected")
      return
    }

    console.log("[v0] File selected:", file.name, file.type, file.size)

    const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"]
    if (!allowedTypes.includes(file.type)) {
      toast.error("Неподржан формат слике. Користите JPEG, PNG или WebP.")
      return
    }

    const maxSize = 5 * 1024 * 1024 // 5MB
    if (file.size > maxSize) {
      toast.error("Фајл је превелик. Максимална величина је 5MB.")
      return
    }

    setIsUploadingPhoto(true)
    console.log("[v0] Starting upload...")

    try {
      const uploadFormData = new FormData()
      uploadFormData.append("file", file)

      console.log("[v0] Sending request to /api/upload")

      const response = await fetch("/api/upload", {
        method: "POST",
        body: uploadFormData,
      })

      console.log("[v0] Upload response status:", response.status)

      const result = await response.json()
      console.log("[v0] Upload result:", result)

      if (result.success && result.url) {
        setPhotoUrl(result.url)
        toast.success("Фотографија је успешно отпремљена и сачувана.")
        console.log("[v0] Photo URL set:", result.url)
      } else {
        const errorMessage = result.error || "Непозната грешка при отпремању"
        console.error("[v0] Upload failed:", errorMessage)
        toast.error("Грешка при отпремању: " + errorMessage)
      }
    } catch (error) {
      console.error("[v0] Upload exception:", error)
      toast.error("Системска грешка при отпремању фотографије.")
    } finally {
      setIsUploadingPhoto(false)
      console.log("[v0] Upload process completed")
    }
  }

  const handleObrisi = () => {
    if (confirm("Да ли сте сигурни да желите да избришете овај унос?")) {
      setFormData({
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
      setPhotoUrl("")
      toast.info("Подаци су враћени на почетне вредности.")
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.first_name || !formData.last_name || !formData.reason) {
      toast.error("Попуните обавезна поља: Име, Презиме и Разлог интересовања")
      return
    }

    setIsLoading(true)
    console.log("[v0] Submitting person with photo URL:", photoUrl)

    try {
      const response = await fetch("/api/persons-of-interest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          photo_url: photoUrl || null,
        }),
      })

      console.log("[v0] Create response status:", response.status)

      if (response.ok) {
        const createdPerson = await response.json()
        console.log("[v0] Person created successfully:", createdPerson)
        toast.success("Запис је успешно креиран у бази података.")
        router.push("/records/persons-of-interest")
      } else {
        const error = await response.json()
        console.error("[v0] Create error:", error)
        toast.error("Грешка при упису: " + (error.error || "Непозната грешка"))
      }
    } catch (error) {
      console.error("[v0] Submit exception:", error)
      toast.error("Критична грешка при чувању података.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#f8f9fa] pb-12">
      <div className="bg-[#003366] text-white p-6 shadow-md mb-8">
        <div className="container mx-auto max-w-4xl flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div className="bg-white p-2 rounded-sm shadow-inner">
              <Building2 className="h-8 w-8 text-[#003366]" />
            </div>
            <div>
              <p className="text-[10px] font-bold tracking-[0.2em] opacity-80 uppercase italic">Сектор за евиденцију</p>
              <h1 className="text-2xl font-black uppercase tracking-tight">Нови оперативни запис</h1>
            </div>
          </div>
          <Button variant="ghost" className="text-white hover:bg-white/10 rounded-none border border-white/20" asChild>
            <Link href="/records/persons-of-interest">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Назад на листу
            </Link>
          </Button>
        </div>
      </div>

      <div className="container mx-auto px-4 max-w-4xl">
        <form onSubmit={handleSubmit} className="space-y-6">
          <Card className="rounded-none border-gray-300 shadow-sm border-t-4 border-t-[#003366]">
            <CardHeader className="bg-gray-50/50 border-b border-gray-100">
              <CardTitle className="flex items-center gap-2 text-[#003366] text-sm font-black uppercase">
                <User className="h-4 w-4" />
                Лични подаци субјекта
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              <div className="flex flex-col md:flex-row gap-6 items-start">
                <div className="relative group">
                  <div className="w-32 h-40 border-2 border-dashed border-gray-300 bg-gray-50 flex flex-col items-center justify-center overflow-hidden transition-colors group-hover:border-[#003366]">
                    {photoUrl ? (
                      <>
                        <img
                          src={photoUrl || "/placeholder.svg"}
                          alt="Preview"
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute top-1 right-1 bg-green-500 text-white rounded-full p-1">
                          <Camera className="h-3 w-3" />
                        </div>
                      </>
                    ) : (
                      <div className="flex flex-col items-center text-gray-400">
                        {isUploadingPhoto ? (
                          <Loader2 className="h-8 w-8 animate-spin text-[#003366]" />
                        ) : (
                          <Camera className="h-8 w-8" />
                        )}
                        <span className="text-[8px] font-black uppercase mt-2">
                          {isUploadingPhoto ? "Отпремање..." : "Нема слике"}
                        </span>
                      </div>
                    )}
                  </div>
                  <input
                    type="file"
                    ref={fileInputRef}
                    className="hidden"
                    accept="image/jpeg,image/jpg,image/png,image/webp"
                    onChange={handlePhotoUpload}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="mt-2 w-full rounded-none h-7 text-[9px] font-black uppercase border-gray-400 bg-transparent"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploadingPhoto}
                  >
                    <Upload className="h-3 w-3 mr-1" />
                    {photoUrl ? "Промени" : "Одабери"}
                  </Button>
                  {photoUrl && <p className="text-[8px] text-green-600 mt-1 text-center font-bold">✓ Слика сачувана</p>}
                </div>

                <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-gray-500">Име *</Label>
                    <Input
                      className="rounded-none border-gray-300 focus-visible:ring-[#003366] font-bold uppercase text-xs"
                      value={formData.first_name}
                      onChange={(e) => handleInputChange("first_name", e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-gray-500">Презиме *</Label>
                    <Input
                      className="rounded-none border-gray-300 focus-visible:ring-[#003366] font-bold uppercase text-xs"
                      value={formData.last_name}
                      onChange={(e) => handleInputChange("last_name", e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-gray-500">Датум рођења</Label>
                    <Input
                      type="date"
                      className="rounded-none border-gray-300 font-bold text-xs"
                      value={formData.date_of_birth}
                      onChange={(e) => handleInputChange("date_of_birth", e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-gray-500">Место рођења</Label>
                    <Input
                      className="rounded-none border-gray-300 font-bold uppercase text-xs"
                      value={formData.place_of_birth}
                      onChange={(e) => handleInputChange("place_of_birth", e.target.value)}
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-none border-gray-300 shadow-sm border-t-4 border-t-red-600">
            <CardHeader className="bg-red-50/50 border-b border-red-100">
              <CardTitle className="flex items-center gap-2 text-red-700 text-sm font-black uppercase">
                <ShieldAlert className="h-4 w-4" />
                Оперативни детаљи
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase text-red-600">
                  Разлог интересовања и законски основ *
                </Label>
                <Textarea
                  className="rounded-none border-gray-300 focus-visible:ring-red-600 text-xs font-bold uppercase italic"
                  value={formData.reason}
                  onChange={(e) => handleInputChange("reason", e.target.value)}
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-gray-500">Ниво приоритета</Label>
                  <Select value={formData.priority_level} onValueChange={(v) => handleInputChange("priority_level", v)}>
                    <SelectTrigger className="rounded-none border-gray-300 text-xs font-bold uppercase">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="rounded-none">
                      <SelectItem value="low" className="uppercase font-bold text-emerald-600">
                        Низак
                      </SelectItem>
                      <SelectItem value="medium" className="uppercase font-bold text-amber-600">
                        Средњи
                      </SelectItem>
                      <SelectItem value="high" className="uppercase font-bold text-red-600">
                        Висок
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center space-x-3 p-3 bg-gray-50 border border-gray-200">
                  <Checkbox
                    id="resolved"
                    className="rounded-none border-gray-400 data-[state=checked]:bg-[#003366]"
                    checked={formData.resolved}
                    onCheckedChange={(c) => handleInputChange("resolved", c as boolean)}
                  />
                  <Label htmlFor="resolved" className="text-[10px] font-black uppercase cursor-pointer text-[#003366]">
                    Предмет је решен
                  </Label>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-between gap-4 pt-6 border-t border-gray-200">
            <Button
              type="button"
              variant="destructive"
              className="rounded-none text-[10px] font-black uppercase h-11 px-6 shadow-md"
              onClick={handleObrisi}
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Обриши све
            </Button>

            <div className="flex gap-4">
              <Button
                type="button"
                variant="outline"
                className="rounded-none border-gray-400 text-[10px] font-black uppercase h-11 px-8 bg-transparent"
                asChild
              >
                <Link href="/records/persons-of-interest">Одустани</Link>
              </Button>
              <Button
                type="submit"
                className="rounded-none bg-[#003366] text-white text-[10px] font-black uppercase h-11 px-10 border-b-4 border-[#001a33] active:border-0 shadow-lg"
                disabled={isLoading || isUploadingPhoto}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Обрада...
                  </>
                ) : (
                  "Сачувај у базу података"
                )}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
