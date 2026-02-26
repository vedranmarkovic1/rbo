"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { ArrowLeft, Printer, Home } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { VehicleRecord } from "@/types"
import Link from "next/link"

export default function VehiclePrintPage({ params }: { params: { id: string } }) {
  const [vehicle, setVehicle] = useState<VehicleRecord | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const fetchVehicle = async () => {
      try {
        const response = await fetch(`/api/vehicles/${params.id}`)
        if (response.ok) {
          const data = await response.json()
          setVehicle(data)
        }
      } catch (error) {
        console.error("Грешка при учитавању возила:", error)
      } finally {
        setLoading(false)
      }
    }
    fetchVehicle()
  }, [params.id])

  const handlePrint = () => {
    window.print()
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-red-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Учитавање...</p>
        </div>
      </div>
    )
  }

  if (!vehicle) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 text-xl">Возило није пронађено</p>
          <Button onClick={() => router.back()} className="mt-4">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Назад
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Print Controls */}
      <div className="print:hidden p-4 bg-gray-100 border-b">
        <div className="max-w-2xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Link href="/dashboard">
              <Button variant="outline" size="sm">
                <Home className="mr-2 h-4 w-4" />
                Назад на контролну таблу
              </Button>
            </Link>
            <Button variant="outline" onClick={() => router.back()}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Назад
            </Button>
          </div>
          <Button onClick={handlePrint}>
            <Printer className="mr-2 h-4 w-4" />
            Штампај
          </Button>
        </div>
      </div>

      {/* Print Content */}
      <div className="max-w-2xl mx-auto p-4">
        <div className="shadow-none border-2 border-black">
          <div className="p-4">
            {/* Header */}
            <div className="text-center border-b-2 border-black pb-3 mb-4">
              <div className="flex items-center justify-center gap-4 mb-2">
                <img src="/images/grb-ministarstva-odbrane.svg" alt="Грб Министарства" className="w-10 h-10" />
                <div>
                  <h1 className="text-sm font-bold">Република Србија</h1>
                  <h1 className="text-sm font-bold">МИНИСТАРСТВО ОДБРАНЕ</h1>
                  <h2 className="text-xs">Ресор за безбедносне операције</h2>
                </div>
                <img src="/images/rbo-grb-final.png" alt="РБО Грб" className="w-10 h-10" />
              </div>
              <h1 className="text-lg font-bold text-red-600 mt-2">РЕГИСТАР ВОЗИЛА</h1>
              <p className="text-xs mt-1">Број предмета: РБО-{vehicle.id.substring(0, 8)}</p>
            </div>

            {/* Vehicle Info */}
            <div className="grid text-xs space-y-2">
              <div>
                <p>
                  <strong>Редни број:</strong> {vehicle.serial_number}
                </p>
                <p>
                  <strong>Регистарска ознака:</strong> {vehicle.license_plate}
                </p>
                {vehicle.make_model && (
                  <p>
                    <strong>Марка и модел:</strong> {vehicle.make_model}
                  </p>
                )}
                {vehicle.color && (
                  <p>
                    <strong>Боја:</strong> {vehicle.color}
                  </p>
                )}
              </div>
              <div>
                <p>
                  <strong>Статус:</strong>{" "}
                  <span className={vehicle.status === "active" ? "text-green-600 font-bold" : "text-gray-600"}>
                    {vehicle.status === "active" ? "АКТИВНО" : "НЕАКТИВНО"}
                  </span>
                </p>
                <p>
                  <strong>Потерница:</strong>{" "}
                  <span className={vehicle.is_wanted ? "text-red-600 font-bold" : "text-green-600"}>
                    {vehicle.is_wanted ? "НА ПОТЕРНИЦИ" : "НЕМА"}
                  </span>
                </p>
                <p>
                  <strong>Датум уноса:</strong> {new Date(vehicle.created_at).toLocaleDateString("sr-RS")}
                </p>
                <p>
                  <strong>Последња измена:</strong> {new Date(vehicle.updated_at).toLocaleDateString("sr-RS")}
                </p>
              </div>
            </div>

            {/* Notes */}
            {vehicle.notes && (
              <div className="mt-4">
                <h3 className="text-sm font-bold mb-1">Белешке:</h3>
                <p className="text-xs whitespace-pre-wrap">{vehicle.notes}</p>
              </div>
            )}

            {/* Wanted Warning */}
            {vehicle.is_wanted && (
              <div className="bg-red-100 border-2 border-red-600 p-3 rounded mt-4">
                <h3 className="font-bold text-red-800 text-sm mb-1">УПОЗОРЕЊЕ:</h3>
                <p className="text-red-800 text-xs font-semibold">
                  ОВО ВОЗИЛО ЈЕ НА ПОТЕРНИЦИ. У СЛУЧАЈУ ПРОНАЛАСКА ОДМАХ ОБАВЕСТИТИ НАДЛЕЖНЕ ОРГАНЕ.
                </p>
              </div>
            )}

            {/* Footer */}
            <div className="mt-4 pt-3 border-t border-black text-right">
              <p className="text-xs font-bold">________________________________________</p>
              <p className="text-xs mt-2">Потпис овлашћеног лица</p>
            </div>

            {/* Print Date */}
            <div className="mt-4 pt-2 border-t border-gray-300 text-right">
              <p className="text-xs text-gray-500">
                Штампано: {new Date().toLocaleDateString("sr-RS")} у {new Date().toLocaleTimeString("sr-RS")}
              </p>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        @media print {
          body {
            margin: 0;
            padding: 0;
          }
          .print\\:hidden {
            display: none !important;
          }
        }
      `}</style>
    </div>
  )
}
