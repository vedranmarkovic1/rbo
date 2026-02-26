"use client"

import { useState, useEffect } from "react"
import { useParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Printer, ArrowLeft } from "lucide-react"
import { useRouter } from "next/navigation"
import Image from "next/image"

interface WantedPerson {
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
  wanted_for: string
  reward_amount: number
  danger_level: "low" | "medium" | "high"
  status: "active" | "captured" | "inactive"
  photo_url?: string
  created_at: string
  updated_at: string
}

export default function WantedPersonPrintPage() {
  const params = useParams()
  const router = useRouter()
  const [person, setPerson] = useState<WantedPerson | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (params.id) {
      fetchWantedPerson(params.id as string)
    }
  }, [params.id])

  const fetchWantedPerson = async (id: string) => {
    try {
      const response = await fetch(`/api/wanted-persons/${id}`)
      if (response.ok) {
        const data = await response.json()
        setPerson(data)
      }
    } catch (error) {
      console.error("Error fetching wanted person:", error)
    } finally {
      setLoading(false)
    }
  }

  const handlePrint = () => {
    window.print()
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Учитавање...</p>
        </div>
      </div>
    )
  }

  if (!person) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 text-xl">Потерница није пронађена</p>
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
      {/* Print Controls - Hidden when printing */}
      <div className="print:hidden p-4 bg-gray-100 border-b">
        <div className="max-w-2xl mx-auto flex justify-between items-center">
          <Button variant="outline" onClick={() => router.back()}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Назад
          </Button>
          <Button onClick={handlePrint}>
            <Printer className="mr-2 h-4 w-4" />
            Штампај
          </Button>
        </div>
      </div>

      {/* Print Content */}
      <div className="max-w-2xl mx-auto p-4">
        <Card className="shadow-none border-2 border-black">
          <CardContent className="p-4">
            {/* Header */}
            <div className="text-center border-b-2 border-black pb-3 mb-4">
              <div className="flex items-center justify-center gap-4 mb-2">
                <Image
                  src="/images/grb-ministarstva-odbrane.svg"
                  alt="Грб Министарства одбране"
                  width={40}
                  height={40}
                  className="object-contain"
                />
                <div>
                  <h1 className="text-sm font-bold">Република Србија</h1>
                  <h1 className="text-sm font-bold">МИНИСТАРСТВО ОДБРАНЕ</h1>
                  <h2 className="text-xs">РЕСОР ЗА БЕЗБЕДНОСНЕ ОПЕРАЦИЈЕ</h2>
                </div>
                <Image
                  src="/images/rbo-grb-final.png"
                  alt="РБО Грб"
                  width={40}
                  height={40}
                  className="object-contain"
                />
              </div>
              <h1 className="text-lg font-bold text-red-600 mt-2">ПОТЕРНИЦА</h1>
              <p className="text-xs mt-1">Број предмета: РБО-{person.id.substring(0, 8)}</p>
            </div>

            {/* Main Content */}
            <div className="grid grid-cols-3 gap-4">
              {/* Photo */}
              <div className="col-span-1">
                {person.photo_url ? (
                  <div className="border-2 border-black p-1">
                    <Image
                      src={person.photo_url || "/placeholder.svg"}
                      alt={`${person.first_name} ${person.last_name}`}
                      width={200}
                      height={250}
                      className="w-full h-auto object-cover"
                    />
                  </div>
                ) : (
                  <div className="border-2 border-black p-1 h-64 flex items-center justify-center bg-gray-100">
                    <p className="text-xs text-gray-500">Нема фотографије</p>
                  </div>
                )}
              </div>

              {/* Personal Information */}
              <div className="col-span-2 space-y-2">
                <div>
                  <h3 className="text-sm font-bold mb-2">ЛИЧНИ ПОДАЦИ:</h3>
                  <div className="space-y-1 text-xs">
                    <p>
                      <strong>Име и презиме:</strong> {person.first_name} {person.last_name}
                    </p>
                    <p>
                      <strong>Датум рођења:</strong> {new Date(person.date_of_birth).toLocaleDateString("sr-RS")}
                    </p>
                    <p>
                      <strong>Место рођења:</strong> {person.place_of_birth}
                    </p>
                    <p>
                      <strong>Држављанство:</strong> {person.nationality}
                    </p>
                    <p>
                      <strong>Висина:</strong> {person.height ? `${person.height} цм` : "Непозната"}
                    </p>
                    <p>
                      <strong>Тежина:</strong> {person.weight ? `${person.weight} кг` : "Непозната"}
                    </p>
                    <p>
                      <strong>Боја очију:</strong> {person.eye_color || "Непозната"}
                    </p>
                    <p>
                      <strong>Боја косе:</strong> {person.hair_color || "Непозната"}
                    </p>
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-bold mb-2">ПОСЕБНЕ ОЗНАКЕ:</h3>
                  <p className="text-xs">{person.distinguishing_marks || "Нема посебних ознака"}</p>
                </div>

                <div>
                  <h3 className="text-sm font-bold mb-2">ПОСЛЕДЊА ПОЗНАТА АДРЕСА:</h3>
                  <p className="text-xs">{person.last_known_location || "Непозната локација"}</p>
                </div>
              </div>
            </div>

            {/* Wanted For */}
            <div className="mt-4 pt-3 border-t border-black">
              <h3 className="text-sm font-bold mb-2">ТРАЖЕН ЗБОГ:</h3>
              <p className="text-xs">{person.wanted_for || "Информације нису доступне"}</p>
            </div>

            {/* Danger Level and Reward */}
            <div className="mt-4 pt-3 border-t border-black">
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div>
                  <p>
                    <strong>Ниво опасности:</strong>
                  </p>
                  <div
                    className={`inline-block px-2 py-1 rounded text-white text-xs font-bold mt-1 ${
                      person.danger_level === "high"
                        ? "bg-red-600"
                        : person.danger_level === "medium"
                          ? "bg-orange-500"
                          : "bg-yellow-500"
                    }`}
                  >
                    {person.danger_level === "high" ? "ВИСОК" : person.danger_level === "medium" ? "СРЕДЊИ" : "НИЗАК"}
                  </div>
                </div>
                {person.reward_amount > 0 && (
                  <div>
                    <p>
                      <strong>Награда:</strong>
                    </p>
                    <p className="text-green-600 font-bold">{person.reward_amount.toLocaleString()} РСД</p>
                  </div>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="mt-4 pt-3 border-t border-black">
              <div className="text-center">
                <p className="text-xs font-bold">
                  СВАКО КО ПОСЕДУЈЕ ИНФОРМАЦИЈЕ О ОВОЈ ОСОБИ ТРЕБА ДА СЕ ОБРАТИ НА НАЈБЛИЖУ ПОЛИЦИЈСКУ СТАНИЦУ
                </p>
                <p className="text-xs mt-2">Контакт: 192 | РБО: +381 63 815 8030 | vedran.markovic.rbo@gmail.com</p>
              </div>
            </div>

            {/* Print Date */}
            <div className="mt-4 pt-2 border-t border-gray-300 text-right">
              <p className="text-xs text-gray-500">
                Штампано: {new Date().toLocaleDateString("sr-RS")} у {new Date().toLocaleTimeString("sr-RS")}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
