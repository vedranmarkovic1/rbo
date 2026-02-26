"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { ArrowLeft, Save, User } from "lucide-react"
import { createPersonRecord, type PersonRecord } from "@/lib/persons-registry-service"
import { DatePickerWithYear } from "@/components/date-picker-with-year"
import Link from "next/link"

export default function NewPersonPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState<Partial<PersonRecord>>({})

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.first_name || !formData.last_name) {
      alert("Име и презиме су обавезни!")
      return
    }

    try {
      setLoading(true)
      const newPerson = await createPersonRecord(formData as Omit<PersonRecord, "id" | "created_at" | "updated_at">)
      router.push(`/records/registry/${newPerson.id}`)
    } catch (error) {
      console.error("Грешка при креирању особе:", error)
      alert("Грешка при креирању особе!")
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  const handleDateChange = (field: string, date: Date | undefined) => {
    setFormData((prev) => ({
      ...prev,
      [field]: date ? date.toISOString().split("T")[0] : undefined,
    }))
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-100 p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Заглавље */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-xl p-6 text-white shadow-lg">
          <div className="flex items-center space-x-3">
            <Link href="/records/registry">
              <Button variant="ghost" size="icon" className="text-white hover:bg-white/20">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <div className="bg-white/20 p-3 rounded-lg">
              <User className="h-8 w-8" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">Додај нову особу</h1>
              <p className="text-blue-100 mt-1">Унос података о новој особи у регистар</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Основни подаци */}
          <Card>
            <CardHeader>
              <CardTitle>Основни подаци</CardTitle>
              <CardDescription>Лични подаци особе</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="first_name">Име *</Label>
                <Input
                  id="first_name"
                  value={formData.first_name || ""}
                  onChange={(e) => handleInputChange("first_name", e.target.value)}
                  required
                />
              </div>
              <div>
                <Label htmlFor="last_name">Презиме *</Label>
                <Input
                  id="last_name"
                  value={formData.last_name || ""}
                  onChange={(e) => handleInputChange("last_name", e.target.value)}
                  required
                />
              </div>
              <div>
                <Label htmlFor="middle_name">Средње име</Label>
                <Input
                  id="middle_name"
                  value={formData.middle_name || ""}
                  onChange={(e) => handleInputChange("middle_name", e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="id_card_number">Број личне карте</Label>
                <Input
                  id="id_card_number"
                  value={formData.id_card_number || ""}
                  onChange={(e) => handleInputChange("id_card_number", e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="gender">Пол</Label>
                <Select onValueChange={(value) => handleInputChange("gender", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Изаберите пол" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="мушки">Мушки</SelectItem>
                    <SelectItem value="женски">Женски</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Датум рођења</Label>
                <DatePickerWithYear
                  date={formData.date_of_birth ? new Date(formData.date_of_birth) : undefined}
                  onDateChange={(date) => handleDateChange("date_of_birth", date)}
                />
              </div>
              <div>
                <Label htmlFor="place_of_birth">Место рођења</Label>
                <Input
                  id="place_of_birth"
                  value={formData.place_of_birth || ""}
                  onChange={(e) => handleInputChange("place_of_birth", e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="citizenship">Држављанство</Label>
                <Input
                  id="citizenship"
                  value={formData.citizenship || ""}
                  onChange={(e) => handleInputChange("citizenship", e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="marital_status">Брачни статус</Label>
                <Select onValueChange={(value) => handleInputChange("marital_status", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Изаберите статус" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="неожењен/неудата">Неожењен/Неудата</SelectItem>
                    <SelectItem value="ожењен/удата">Ожењен/Удата</SelectItem>
                    <SelectItem value="разведен/разведена">Разведен/Разведена</SelectItem>
                    <SelectItem value="удовац/удовица">Удовац/Удовица</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Контакт подаци */}
          <Card>
            <CardHeader>
              <CardTitle>Контакт подаци</CardTitle>
              <CardDescription>Адреса и контакт информације</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <Label htmlFor="address">Адреса становања</Label>
                <Input
                  id="address"
                  value={formData.address || ""}
                  onChange={(e) => handleInputChange("address", e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="city">Град</Label>
                <Input
                  id="city"
                  value={formData.city || ""}
                  onChange={(e) => handleInputChange("city", e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="postal_code">Поштански број</Label>
                <Input
                  id="postal_code"
                  value={formData.postal_code || ""}
                  onChange={(e) => handleInputChange("postal_code", e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="phone">Телефон</Label>
                <Input
                  id="phone"
                  value={formData.phone || ""}
                  onChange={(e) => handleInputChange("phone", e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="email">Е-пошта</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email || ""}
                  onChange={(e) => handleInputChange("email", e.target.value)}
                />
              </div>
            </CardContent>
          </Card>

          {/* Документи */}
          <Card>
            <CardHeader>
              <CardTitle>Документи</CardTitle>
              <CardDescription>Подаци о личним документима</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="document_number">Број личне карте / пасоша</Label>
                <Input
                  id="document_number"
                  value={formData.document_number || ""}
                  onChange={(e) => handleInputChange("document_number", e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="document_issue_place">Место издавања документа</Label>
                <Input
                  id="document_issue_place"
                  value={formData.document_issue_place || ""}
                  onChange={(e) => handleInputChange("document_issue_place", e.target.value)}
                />
              </div>
              <div>
                <Label>Датум издавања документа</Label>
                <DatePickerWithYear
                  date={formData.document_issue_date ? new Date(formData.document_issue_date) : undefined}
                  onDateChange={(date) => handleDateChange("document_issue_date", date)}
                />
              </div>
              <div>
                <Label>Важност документа</Label>
                <DatePickerWithYear
                  date={formData.document_expiry_date ? new Date(formData.document_expiry_date) : undefined}
                  onDateChange={(date) => handleDateChange("document_expiry_date", date)}
                />
              </div>
            </CardContent>
          </Card>

          {/* Слика */}
          <Card>
            <CardHeader>
              <CardTitle>Слика лица</CardTitle>
              <CardDescription>URL адреса слике особе</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="photo_url">URL слике</Label>
                  <Input
                    id="photo_url"
                    value={formData.photo_url || ""}
                    onChange={(e) => handleInputChange("photo_url", e.target.value)}
                    placeholder="https://example.com/photo.jpg"
                  />
                </div>
                {formData.photo_url && (
                  <div className="mt-4">
                    <img
                      src={formData.photo_url || "/placeholder.svg"}
                      alt="Преглед слике"
                      className="w-32 h-32 object-cover rounded-lg border"
                      onError={(e) => {
                        e.currentTarget.style.display = "none"
                      }}
                    />
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Додатни подаци */}
          <Card>
            <CardHeader>
              <CardTitle>Додатни подаци</CardTitle>
              <CardDescription>Занимање и образовање</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="occupation">Занимање</Label>
                <Input
                  id="occupation"
                  value={formData.occupation || ""}
                  onChange={(e) => handleInputChange("occupation", e.target.value)}
                />
              </div>
              <div className="md:col-span-2">
                <Label htmlFor="education">Образовање</Label>
                <Textarea
                  id="education"
                  value={formData.education || ""}
                  onChange={(e) => handleInputChange("education", e.target.value)}
                  placeholder="Унесите податке о образовању..."
                  rows={4}
                />
              </div>
            </CardContent>
          </Card>

          {/* Дугмад */}
          <div className="flex justify-end space-x-4">
            <Link href="/records/registry">
              <Button variant="outline">Откажи</Button>
            </Link>
            <Button type="submit" disabled={loading}>
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Чување...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  Сачувај
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
