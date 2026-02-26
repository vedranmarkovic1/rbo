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
import { ArrowLeft, Save, Car, Home } from "lucide-react"
import Link from "next/link"
import type { VehicleRecord } from "@/types"

export default function EditVehiclePage({ params }: { params: { id: string } }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [initialLoading, setInitialLoading] = useState(true)
  const [formData, setFormData] = useState({
    license_plate: "",
    make_model: "",
    color: "",
    notes: "",
    status: "active" as "active" | "inactive",
    is_wanted: false,
  })

  useEffect(() => {
    fetchVehicle()
  }, [params.id])

  const fetchVehicle = async () => {
    try {
      const response = await fetch(`/api/vehicles/${params.id}`)
      if (response.ok) {
        const vehicle: VehicleRecord = await response.json()
        setFormData({
          license_plate: vehicle.license_plate,
          make_model: vehicle.make_model || "",
          color: vehicle.color || "",
          notes: vehicle.notes || "",
          status: vehicle.status,
          is_wanted: vehicle.is_wanted,
        })
      }
    } catch (error) {
      console.error("Error fetching vehicle:", error)
    } finally {
      setInitialLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await fetch(`/api/vehicles/${params.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        router.push(`/records/vehicles/${params.id}`)
      } else {
        alert("Грешка при чувању измена")
      }
    } catch (error) {
      console.error("Error updating vehicle:", error)
      alert("Грешка при чувању измена")
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (field: string, value: any) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  if (initialLoading) {
    return (
      <div className="container mx-auto py-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Учитавање...</div>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto py-6 max-w-2xl">
      <div className="flex items-center gap-4 mb-6">
        <Link href="/dashboard">
          <Button variant="outline" size="sm">
            <Home className="h-4 w-4 mr-2" />
            Назад на контролну таблу
          </Button>
        </Link>
        <Link href={`/records/vehicles/${params.id}`}>
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Назад на возило
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold">Измени возило</h1>
          <p className="text-gray-600">Измените податке о возилу</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Car className="h-5 w-5" />
            Подаци о возилу
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* License Plate */}
            <div className="space-y-2">
              <Label htmlFor="license_plate" className="text-sm font-medium">
                Регистарска ознака *
              </Label>
              <Input
                id="license_plate"
                placeholder="нпр. BG-123-AB"
                value={formData.license_plate}
                onChange={(e) => handleInputChange("license_plate", e.target.value)}
                required
                className="uppercase"
              />
            </div>

            {/* Make and Model */}
            <div className="space-y-2">
              <Label htmlFor="make_model" className="text-sm font-medium">
                Марка и модел
              </Label>
              <Input
                id="make_model"
                placeholder="нпр. Volkswagen Golf"
                value={formData.make_model}
                onChange={(e) => handleInputChange("make_model", e.target.value)}
              />
            </div>

            {/* Color */}
            <div className="space-y-2">
              <Label htmlFor="color" className="text-sm font-medium">
                Боја
              </Label>
              <Input
                id="color"
                placeholder="нпр. Црна"
                value={formData.color}
                onChange={(e) => handleInputChange("color", e.target.value)}
              />
            </div>

            {/* Status */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">Статус</Label>
              <Select
                value={formData.status}
                onValueChange={(value: "active" | "inactive") => handleInputChange("status", value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Активно</SelectItem>
                  <SelectItem value="inactive">Неактивно</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Wanted Status */}
            <div className="flex items-center space-x-2">
              <Checkbox
                id="is_wanted"
                checked={formData.is_wanted}
                onCheckedChange={(checked) => handleInputChange("is_wanted", checked)}
              />
              <Label htmlFor="is_wanted" className="text-sm font-medium">
                Возило је на потерници
              </Label>
            </div>

            {/* Notes */}
            <div className="space-y-2">
              <Label htmlFor="notes" className="text-sm font-medium">
                Белешке
              </Label>
              <Textarea
                id="notes"
                placeholder="Додатни подаци (име власника, службени ауто, итд.)"
                value={formData.notes}
                onChange={(e) => handleInputChange("notes", e.target.value)}
                rows={4}
              />
            </div>

            {/* Submit Button */}
            <div className="flex gap-4 pt-4">
              <Button type="submit" disabled={loading} className="flex-1">
                <Save className="mr-2 h-4 w-4" />
                {loading ? "Чување..." : "Сачувај измене"}
              </Button>
              <Link href={`/records/vehicles/${params.id}`}>
                <Button type="button" variant="outline">
                  Откажи
                </Button>
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
