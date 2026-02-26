"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { useRouter, useParams } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import { Upload, User, ArrowLeft, Save, Building2, ShieldAlert } from "lucide-react"
import { getWantedPersonById, updateWantedPerson, uploadWantedPersonPhoto } from "@/lib/wanted-service"

type WantedPerson = {
  id: string
  first_name: string
  last_name: string
  date_of_birth: string
  nationality: string
  height: number
  weight: number
  eye_color: string
  hair_color: string
  distinguishing_marks: string
  last_known_location: string
  wanted_for: string
  danger_level: "low" | "medium" | "high" | "extreme"
  status: "active" | "captured" | "closed"
  photo_url?: string
}

export default function EditWantedPersonPage() {
  const router = useRouter()
  const params = useParams()
  const { toast } = useToast()
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [uploadingPhoto, setUploadingPhoto] = useState(false)
  const [person, setPerson] = useState<WantedPerson | null>(null)
  const [photoPreview, setPhotoPreview] = useState<string | null>(null)

  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    date_of_birth: "",
    nationality: "",
    height: "",
    weight: "",
    eye_color: "",
    hair_color: "",
    distinguishing_marks: "",
    last_known_location: "",
    wanted_for: "",
    danger_level: "low" as "low" | "medium" | "high" | "extreme",
    status: "active" as "active" | "captured" | "closed",
  })

  useEffect(() => {
    const fetchPerson = async () => {
      try {
        const data = await getWantedPersonById(params.id as string)
        if (data) {
          setPerson(data)
          setFormData({
            first_name: data.first_name,
            last_name: data.last_name,
            date_of_birth: data.date_of_birth,
            nationality: data.nationality,
            height: data.height.toString(),
            weight: data.weight.toString(),
            eye_color: data.eye_color,
            hair_color: data.hair_color,
            distinguishing_marks: data.distinguishing_marks,
            last_known_location: data.last_known_location,
            wanted_for: data.wanted_for,
            danger_level: data.danger_level,
            status: data.status,
          })
          setPhotoPreview(data.photo_url || null)
        } else {
          router.push("/records/wanted")
        }
      } catch (error) {
        toast({ title: "Грешка", description: "Грешка при учитавању", variant: "destructive" })
        router.push("/records/wanted")
      } finally {
        setLoading(false)
      }
    }
    fetchPerson()
  }, [params.id, toast, router])

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handlePhotoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file || !person) return

    setUploadingPhoto(true)
    try {
      const reader = new FileReader()
      reader.onload = (e) => setPhotoPreview(e.target?.result as string)
      reader.readAsDataURL(file)

      const result = await uploadWantedPersonPhoto(file, person.id)
      if (result.success) {
        toast({ title: "Успешно", description: "Слика је ажурирана" })
      }
    } catch (error) {
      toast({ title: "Грешка", description: "Неуспешан upload", variant: "destructive" })
    } finally {
      setUploadingPhoto(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!person) return
    setSubmitting(true)

    try {
      const updateData = {
        ...formData,
        height: Number.parseInt(formData.height) || 0,
        weight: Number.parseInt(formData.weight) || 0,
      }
      const result = await updateWantedPerson(person.id, updateData)
      if (result.success) {
        toast({ title: "Успешно", description: "Запис је ажуриран" })
        router.push(`/records/wanted/${person.id}`)
      }
    } catch (error) {
      toast({ title: "Грешка", description: "Дошло је до грешке", variant: "destructive" })
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <div className="p-10 text-center uppercase font-bold">Учитавање...</div>

  return (
    <div className="min-h-screen bg-[#f8f9fa]">
      {/* HEADER */}
      <div className="bg-[#003366] text-white p-6 shadow-md">
        <div className="container mx-auto flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div className="bg-white p-2 rounded-sm">
              <Building2 className="h-8 w-8 text-[#003366]" />
            </div>
            <div>
              <p className="text-[10px] font-bold tracking-widest opacity-80 uppercase">Административни панел</p>
              <h1 className="text-2xl font-black uppercase tracking-tight">Измена досијеа: {person?.first_name} {person?.last_name}</h1>
            </div>
          </div>
          <Button 
            variant="outline" 
            onClick={() => router.back()}
            className="bg-transparent border-white text-white hover:bg-white/10 rounded-none uppercase font-bold text-xs"
          >
            <ArrowLeft className="mr-2 h-4 w-4" /> Повратак
          </Button>
        </div>
      </div>

      <div className="container mx-auto p-6 -mt-4">
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            
            {/* LEVA KOLONA: FOTOGRAFIJA I STATUS */}
            <div className="lg:col-span-1 space-y-6">
              <Card className="rounded-none border-gray-300 shadow-sm">
                <div className="bg-[#f1f3f5] p-2 border-b border-gray-200">
                  <p className="text-[10px] font-black uppercase text-gray-600">Идентификациона Фотографија</p>
                </div>
                <CardContent className="p-4 flex flex-col items-center">
                  <div className="w-full aspect-[3/4] bg-gray-100 border-2 border-gray-200 mb-4 overflow-hidden flex items-center justify-center relative group">
                    {photoPreview ? (
                      <img src={photoPreview} alt="Dosije" className="w-full h-full object-cover" />
                    ) : (
                      <User className="h-20 w-20 text-gray-300" />
                    )}
                    <label className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center cursor-pointer text-white text-xs font-bold uppercase">
                      <Upload className="h-6 w-6 mb-2" />
                      Промени слику
                      <input type="file" className="hidden" accept="image/*" onChange={handlePhotoUpload} />
                    </label>
                  </div>
                  {uploadingPhoto && <p className="text-[10px] font-bold text-blue-600 animate-pulse uppercase">Синхронизација...</p>}
                </CardContent>
              </Card>

              <Card className="rounded-none border-gray-300 shadow-sm">
                <div className="bg-[#f1f3f5] p-2 border-b border-gray-200">
                  <p className="text-[10px] font-black uppercase text-gray-600">Сигурносни parametri</p>
                </div>
                <CardContent className="p-4 space-y-4">
                  <div className="space-y-1">
                    <Label className="text-[10px] font-black uppercase text-gray-500">Ниво Опасности</Label>
                    <Select value={formData.danger_level} onValueChange={(v) => handleInputChange("danger_level", v)}>
                      <SelectTrigger className="rounded-none border-gray-300 font-bold uppercase text-xs h-10">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">Низак</SelectItem>
                        <SelectItem value="medium">Средњи</SelectItem>
                        <SelectItem value="high" className="text-orange-600 font-bold">Висок</SelectItem>
                        <SelectItem value="extreme" className="text-red-600 font-bold">Екстреман</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-[10px] font-black uppercase text-gray-500">Тренутни Статус</Label>
                    <Select value={formData.status} onValueChange={(v) => handleInputChange("status", v)}>
                      <SelectTrigger className="rounded-none border-gray-300 font-bold uppercase text-xs h-10">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="active">Активна потрага</SelectItem>
                        <SelectItem value="captured">Лишен слободе</SelectItem>
                        <SelectItem value="closed">Предмет затворен</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* DESNA KOLONA: PODACI */}
            <div className="lg:col-span-3">
              <Card className="rounded-none border-gray-300 shadow-sm">
                <div className="bg-white p-4 border-b border-gray-200 flex items-center gap-2">
                  <ShieldAlert className="h-5 w-5 text-[#003366]" />
                  <h3 className="text-sm font-black uppercase text-gray-800 tracking-tight">Лични подаaci i detalji poternice</h3>
                </div>
                <CardContent className="p-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
                    {/* IME I PREZIME */}
                    <div className="space-y-1">
                      <Label className="text-[10px] font-black uppercase text-gray-500">Име (Preme zvaničnim dokumentima)</Label>
                      <Input 
                        value={formData.first_name} 
                        onChange={(e) => handleInputChange("first_name", e.target.value)}
                        className="rounded-none border-gray-300 focus:ring-[#003366]"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[10px] font-black uppercase text-gray-500">Презиме</Label>
                      <Input 
                        value={formData.last_name} 
                        onChange={(e) => handleInputChange("last_name", e.target.value)}
                        className="rounded-none border-gray-300 focus:ring-[#003366]"
                      />
                    </div>

                    {/* DATUM I DRZAVLJANSTVO */}
                    <div className="space-y-1">
                      <Label className="text-[10px] font-black uppercase text-gray-500">Датум Рођења</Label>
                      <Input 
                        type="date"
                        value={formData.date_of_birth} 
                        onChange={(e) => handleInputChange("date_of_birth", e.target.value)}
                        className="rounded-none border-gray-300 h-10"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[10px] font-black uppercase text-gray-500">Држављанство</Label>
                      <Input 
                        value={formData.nationality} 
                        onChange={(e) => handleInputChange("nationality", e.target.value)}
                        className="rounded-none border-gray-300 h-10 uppercase"
                      />
                    </div>

                    {/* FIZICKI OPIS GRID */}
                    <div className="md:col-span-2 grid grid-cols-2 md:grid-cols-4 gap-4 py-4 border-y border-gray-100 my-2">
                      <div className="space-y-1">
                        <Label className="text-[10px] font-black uppercase text-gray-400">Висина (cm)</Label>
                        <Input type="number" value={formData.height} onChange={(e) => handleInputChange("height", e.target.value)} className="rounded-none" />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-[10px] font-black uppercase text-gray-400">Тежина (kg)</Label>
                        <Input type="number" value={formData.weight} onChange={(e) => handleInputChange("weight", e.target.value)} className="rounded-none" />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-[10px] font-black uppercase text-gray-400">Боја Очију</Label>
                        <Input value={formData.eye_color} onChange={(e) => handleInputChange("eye_color", e.target.value)} className="rounded-none" />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-[10px] font-black uppercase text-gray-400">Боја Косе</Label>
                        <Input value={formData.hair_color} onChange={(e) => handleInputChange("hair_color", e.target.value)} className="rounded-none" />
                      </div>
                    </div>

                    {/* TEXT AREAS */}
                    <div className="md:col-span-2 space-y-1">
                      <Label className="text-[10px] font-black uppercase text-gray-500">Посебне ознаке i Karakteristike</Label>
                      <Textarea 
                        value={formData.distinguishing_marks} 
                        onChange={(e) => handleInputChange("distinguishing_marks", e.target.value)}
                        className="rounded-none border-gray-300 min-h-[80px]"
                      />
                    </div>

                    <div className="md:col-span-2 space-y-1">
                      <Label className="text-[10px] font-black uppercase text-gray-500">Последња Позната Локација</Label>
                      <Input 
                        value={formData.last_known_location} 
                        onChange={(e) => handleInputChange("last_known_location", e.target.value)}
                        className="rounded-none border-gray-300"
                      />
                    </div>

                    <div className="md:col-span-2 space-y-1">
                      <Label className="text-[10px] font-black uppercase text-red-600 font-bold">Разлог Потраге / Кривично Дело</Label>
                      <Textarea 
                        value={formData.wanted_for} 
                        onChange={(e) => handleInputChange("wanted_for", e.target.value)}
                        className="rounded-none border-red-200 focus:border-red-600 min-h-[100px] bg-red-50/10"
                      />
                    </div>
                  </div>

                  <div className="mt-8 flex justify-end gap-3 border-t border-gray-100 pt-6">
                    <Button 
                      type="button" 
                      variant="ghost" 
                      onClick={() => router.back()}
                      className="rounded-none uppercase font-bold text-xs"
                    >
                      Откажи
                    </Button>
                    <Button 
                      type="submit" 
                      disabled={submitting}
                      className="bg-[#003366] hover:bg-[#002244] rounded-none px-8 uppercase font-black text-xs h-11"
                    >
                      {submitting ? "Обрада..." : <><Save className="mr-2 h-4 w-4" /> Сачувај у Базу</>}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
