"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { ArrowLeft, Save, User } from "lucide-react"
import { getPersonnelRecord, updatePersonnelRecord, type PersonnelRecord } from "@/lib/personnel-registry-service"
import { DatePickerWithYear } from "@/components/date-picker-with-year"
import Link from "next/link"

export default function EditPersonnelPage() {
  const params = useParams()
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [formData, setFormData] = useState<Partial<PersonnelRecord>>({})

  useEffect(() => {
    if (params.id) {
      loadPerson()
    }
  }, [params.id])

  const loadPerson = async () => {
    try {
      setLoading(true)
      const data = await getPersonnelRecord(params.id as string)
      setFormData(data)
    } catch (error) {
      console.error("Грешка при учитавању особе:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.first_name || !formData.last_name) {
      alert("Име и презиме су обавезни!")
      return
    }

    try {
      setSaving(true)
      await updatePersonnelRecord(params.id as string, formData)
      router.push(`/records/registry/${params.id}`)
    } catch (error) {
      console.error("Грешка при ажурирању особе:", error)
      alert("Грешка при ажурирању особе!")
    } finally {
      setSaving(false)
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

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-100 p-6">
        <div className="max-w-4xl mx-auto">
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Учитавање података...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-100 p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Заглавље */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-xl p-6 text-white shadow-lg">
          <div className="flex items-center space-x-3">
            <Link href={`/records/registry/${params.id}`}>
              <Button variant="ghost" size="icon" className="text-white hover:bg-white/20">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <div className="bg-white/20 p-3 rounded-lg">
              <User className="h-8 w-8" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">Уреди особу</h1>
              <p className="text-blue-100 mt-1">
                {formData.first_name} {formData.last_name}
              </p>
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
                <Label htmlFor="id_card_number">Број легитимације</Label>
                <Input
                  id="id_card_number"
                  value={formData.id_card_number || ""}
                  onChange={(e) => handleInputChange("id_card_number", e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="gender">Пол</Label>
                <Select value={formData.gender || ""} onValueChange={(value) => handleInputChange("gender", value)}>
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
                <Label htmlFor="address">Адреса станovanja</Label>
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
                <Label htmlFor="document_number">Број лične карте / пасоша</Label>
                <Input
                  id="document_number"
                  value={formData.document_number || ""}
                  onChange={(e) => handleInputChange("document_number", e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="document_issue_place">Место издавања докуме��та</Label>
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

          {/* Службени подаци */}
          <Card>
            <CardHeader>
              <CardTitle>Службени подаци</CardTitle>
              <CardDescription>Подаци о запослењу и служби</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="job_position">Радно место</Label>
                <Input
                  id="job_position"
                  value={formData.job_position || ""}
                  onChange={(e) => handleInputChange("job_position", e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="rank">Чин</Label>
                <Select value={formData.rank || ""} onValueChange={(value) => handleInputChange("rank", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Изаберите чин" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Пуковник">Пуковник</SelectItem>
                    <SelectItem value="Потпуковник">Потпуковник</SelectItem>
                    <SelectItem value="Мајор">Мајор</SelectItem>
                    <SelectItem value="Капетан">Капетан</SelectItem>
                    <SelectItem value="Поручник">Поручник</SelectItem>
                    <SelectItem value="Заставник">Заставник</SelectItem>
                    <SelectItem value="Наредник">Наредник</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="status">Статус</Label>
                <Select value={formData.status || ""} onValueChange={(value) => handleInputChange("status", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Изаберите статус" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="активан">Активан</SelectItem>
                    <SelectItem value="неактиван">Неактиван</SelectItem>
                    <SelectItem value="пензионисан">Пензионисан</SelectItem>
                    <SelectItem value="отпуштен">Отпуштен</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="unit_department">Јединица / одељење</Label>
                <Select
                  value={formData.unit_department || ""}
                  onValueChange={(value) => handleInputChange("unit_department", value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Изаберите јединицу" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Оперативно одељење">Оперативно одељење</SelectItem>
                    <SelectItem value="Аналитичко одељење">Аналитичко одељење</SelectItem>
                    <SelectItem value="Специјалне јединице">Специјалне јединице</SelectItem>
                    <SelectItem value="Техничка подршка">Техничка подршка</SelectItem>
                    <SelectItem value="Административно одељење">Административно одељење</SelectItem>
                    <SelectItem value="Безбедносно одељење">Безбедносно одељење</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="md:col-span-2">
                <Label>Датум запослења</Label>
                <DatePickerWithYear
                  date={formData.employment_date ? new Date(formData.employment_date) : undefined}
                  onDateChange={(date) => handleDateChange("employment_date", date)}
                />
              </div>
            </CardContent>
          </Card>

          {/* Образовање */}
          <Card>
            <CardHeader>
              <CardTitle>Образовање</CardTitle>
              <CardDescription>Подаци о школовању и квалификацијама</CardDescription>
            </CardHeader>
            <CardContent>
              <div>
                <Label htmlFor="education">Школовање</Label>
                <Textarea
                  id="education"
                  value={formData.education || ""}
                  onChange={(e) => handleInputChange("education", e.target.value)}
                  placeholder="Унесите податке о школовању, квалификацијама, курсевима..."
                  rows={4}
                />
              </div>
            </CardContent>
          </Card>

          {/* Дугмад */}
          <div className="flex justify-end space-x-4">
            <Link href={`/records/registry/${params.id}`}>
              <Button variant="outline">Откажи</Button>
            </Link>
            <Button type="submit" disabled={saving}>
              {saving ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Чување...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  Сачувај измене
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
