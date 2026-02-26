"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Edit, Printer, Trash2, Car, AlertTriangle, Calendar, FileText, Home } from "lucide-react"
import type { VehicleRecord } from "@/types"
import { useRouter } from "next/navigation"

export default function VehicleDetailsPage({ params }: { params: { id: string } }) {
  const [vehicle, setVehicle] = useState<VehicleRecord | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    fetchVehicle()
  }, [params.id])

  const fetchVehicle = async () => {
    try {
      const response = await fetch(`/api/vehicles/${params.id}`)
      if (response.ok) {
        const data = await response.json()
        setVehicle(data)
      }
    } catch (error) {
      console.error("Error fetching vehicle:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    if (confirm("Да ли сте сигурни да желите да обришете ово возило?")) {
      try {
        const response = await fetch(`/api/vehicles/${params.id}`, {
          method: "DELETE",
        })
        if (response.ok) {
          router.push("/records/vehicles")
        }
      } catch (error) {
        console.error("Error deleting vehicle:", error)
      }
    }
  }

  if (loading) {
    return (
      <div className="container mx-auto py-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Учитавање...</div>
        </div>
      </div>
    )
  }

  if (!vehicle) {
    return (
      <div className="container mx-auto py-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold">Возило није пронађено</h1>
          <Link href="/records/vehicles">
            <Button className="mt-4">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Назад на листу
            </Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto py-6 max-w-4xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <Link href="/records/vehicles">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Назад на возила
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Car className="h-6 w-6" />
              {vehicle.license_plate}
            </h1>
            <p className="text-gray-600">Детаљи возила • {vehicle.serial_number}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link href={`/records/vehicles/${vehicle.id}/edit`}>
            <Button variant="outline">
              <Edit className="mr-2 h-4 w-4" />
              Измени
            </Button>
          </Link>
          <Link href={`/records/vehicles/${vehicle.id}/print`}>
            <Button variant="outline">
              <Printer className="mr-2 h-4 w-4" />
              Штампај
            </Button>
          </Link>
          <Button variant="destructive" onClick={handleDelete}>
            <Trash2 className="mr-2 h-4 w-4" />
            Обриши
          </Button>
        </div>
      </div>

      {/* Warning for wanted vehicles */}
      {vehicle.is_wanted && (
        <Card className="border-red-200 bg-red-50 mb-6">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <AlertTriangle className="h-6 w-6 text-red-600" />
              <div>
                <h3 className="font-semibold text-red-800">Возило на потерници</h3>
                <p className="text-red-700 text-sm">
                  Ово возило је означено као тражено. У случају проналаска одмах обавестити надлежне органе.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Information */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Car className="h-5 w-5" />
                Основни подаци
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Редни број</label>
                  <p className="text-lg font-mono">{vehicle.serial_number}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Регистарска ознака</label>
                  <p className="text-lg font-semibold">{vehicle.license_plate}</p>
                </div>
              </div>

              {(vehicle.make_model || vehicle.color) && (
                <div className="grid grid-cols-2 gap-4">
                  {vehicle.make_model && (
                    <div>
                      <label className="text-sm font-medium text-gray-500">Марка и модел</label>
                      <p className="text-base">{vehicle.make_model}</p>
                    </div>
                  )}
                  {vehicle.color && (
                    <div>
                      <label className="text-sm font-medium text-gray-500">Боја</label>
                      <p className="text-base">{vehicle.color}</p>
                    </div>
                  )}
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Статус</label>
                  <div className="mt-1">
                    <Badge variant={vehicle.status === "active" ? "default" : "secondary"}>
                      {vehicle.status === "active" ? "Активно" : "Неактивно"}
                    </Badge>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Потерница</label>
                  <div className="mt-1">
                    <Badge variant={vehicle.is_wanted ? "destructive" : "outline"}>
                      {vehicle.is_wanted ? "На потерници" : "Није на потерници"}
                    </Badge>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Notes */}
          {vehicle.notes && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Белешке
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="whitespace-pre-wrap text-gray-700">{vehicle.notes}</p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Dates */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Датуми
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-500">Датум уноса</label>
                <p className="text-sm">{new Date(vehicle.created_at).toLocaleDateString("sr-RS")}</p>
                <p className="text-xs text-gray-500">{new Date(vehicle.created_at).toLocaleTimeString("sr-RS")}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Последња измена</label>
                <p className="text-sm">{new Date(vehicle.updated_at).toLocaleDateString("sr-RS")}</p>
                <p className="text-xs text-gray-500">{new Date(vehicle.updated_at).toLocaleTimeString("sr-RS")}</p>
              </div>
            </CardContent>
          </Card>

          {/* System Info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Системске информације</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div>
                <label className="text-xs font-medium text-gray-500">ID записа</label>
                <p className="text-xs font-mono text-gray-600">{vehicle.id}</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
