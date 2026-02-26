"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { getWantedPersonById } from "@/lib/wanted-service"
import type { WantedPerson } from "@/lib/wanted-service"
import { FileText, Printer, ChevronLeft, AlertTriangle, User, MapPin, Clock, Shield, Check } from "lucide-react"
import { BackButton } from "@/components/back-button"
import Link from "next/link"

export default function WantedPersonDetailsPage({ params }: { params: { id: string } }) {
  const [person, setPerson] = useState<WantedPerson | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const fetchPersonData = async () => {
      try {
        const personData = await getWantedPersonById(params.id)
        setPerson(personData)
      } catch (error) {
        console.error("Грешка при учитавању података о траженој особи:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchPersonData()
  }, [params.id])

  // Render danger level badge
  const renderDangerLevelBadge = (level: string) => {
    switch (level) {
      case "extreme":
        return <Badge className="bg-red-600 hover:bg-red-700 shadow-sm text-lg px-4 py-1">Екстремно опасан</Badge>
      case "high":
        return <Badge className="bg-red-500 hover:bg-red-600 shadow-sm text-lg px-4 py-1">Високо опасан</Badge>
      case "medium":
        return <Badge className="bg-amber-500 hover:bg-amber-600 shadow-sm text-lg px-4 py-1">Средње опасан</Badge>
      case "low":
        return <Badge className="bg-green-500 hover:bg-green-600 shadow-sm text-lg px-4 py-1">Ниско опасан</Badge>
      default:
        return null
    }
  }

  // Render status badge
  const renderStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return (
          <div className="flex items-center space-x-2 text-red-600">
            <AlertTriangle className="h-5 w-5" />
            <span className="font-bold uppercase text-lg">Активна потрага</span>
          </div>
        )
      case "captured":
        return (
          <div className="flex items-center space-x-2 text-green-600">
            <Check className="h-5 w-5" />
            <span className="font-bold uppercase text-lg">Ухапшен</span>
          </div>
        )
      case "closed":
        return (
          <div className="flex items-center space-x-2 text-gray-600">
            <Shield className="h-5 w-5" />
            <span className="font-bold uppercase text-lg">Затворен случај</span>
          </div>
        )
      default:
        return null
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-200px)]">
        <div className="text-center">
          <User className="h-10 w-10 mx-auto mb-2 text-muted-foreground animate-pulse" />
          <p className="text-muted-foreground">Учитавање података о траженој особи...</p>
        </div>
      </div>
    )
  }

  if (!person) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-200px)]">
        <div className="text-center">
          <AlertTriangle className="h-10 w-10 mx-auto mb-2 text-red-500" />
          <p className="text-lg font-medium">Тражена особа није пронађена</p>
          <p className="text-muted-foreground mt-1">Тражена особа са ID {params.id} не постоји у систему</p>
          <Button onClick={() => router.back()} variant="outline" className="mt-4">
            <ChevronLeft className="h-4 w-4 mr-2" /> Назад
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-red-50 to-orange-50">
      <div className="container mx-auto p-6 space-y-6">
        <div className="flex items-center justify-between">
          <BackButton />
          <div className="flex items-center space-x-2">
            <Button asChild variant="outline" className="border-red-200 text-red-700 hover:bg-red-50">
              <Link href={`/records/wanted/${person.id}/edit`}>
                <FileText className="h-4 w-4 mr-2" />
                Измени податке
              </Link>
            </Button>
            <Button asChild className="bg-red-600 hover:bg-red-700">
              <Link href={`/records/wanted/${person.id}/print`}>
                <Printer className="h-4 w-4 mr-2" />
                Штампај потерницу
              </Link>
            </Button>
          </div>
        </div>

        {/* FBI-Style Wanted Poster */}
        <Card className="border-0 shadow-2xl bg-white overflow-hidden mx-auto max-w-5xl transform hover:scale-[1.01] transition-all duration-300">
          {/* Update Header Section with correct emblems */}
          <div className="bg-gradient-to-r from-red-800 to-red-900 text-white text-center py-6 border-b-8 border-red-950">
            <div className="flex justify-between items-center px-8">
              <div className="flex flex-col items-center">
                <img src="/images/design-mode/RBO%20GRB%281%29%281%29.svg" alt="РБО" className="h-16 w-16" />
                <div className="text-xs mt-1 font-medium">РЕСОР ЗА БЕЗБЕДНОСНЕ ОПЕРАЦИЈЕ</div>
              </div>
              <div>
                <h1 className="text-5xl font-bold tracking-tight uppercase">ТРАЖИ СЕ</h1>
                <div className="text-lg mt-1">РЕПУБЛИКА СРБИЈА</div>
              </div>
              <div className="flex flex-col items-center">
                <img
                  src="/images/design-mode/Grb_Ministarstva_odbrane_Srbije%281%29%281%29.svg"
                  alt="Министарство одбране"
                  className="h-16 w-16"
                />
                <div className="text-xs mt-1 font-medium">МИНИСТАРСТВО ОДБРАНЕ</div>
              </div>
            </div>
          </div>

          <CardContent className="p-0">
            <div className="grid md:grid-cols-[1fr_2fr] gap-0">
              {/* Photo and Primary Info Section */}
              <div className="bg-gray-100 p-8 flex flex-col items-center justify-start border-r border-gray-300">
                {/* Photo */}
                <div className="bg-white p-4 border-2 border-gray-300 shadow-xl mb-6 w-full max-w-xs">
                  <div className="aspect-[3/4] w-full relative border border-gray-300 shadow-inner overflow-hidden">
                    {person.photo_url ? (
                      <img
                        src={person.photo_url || "/placeholder.svg"}
                        alt={`${person.first_name} ${person.last_name}`}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                        <User className="h-32 w-32 text-gray-400" />
                      </div>
                    )}
                  </div>
                  <div className="mt-4 text-center">
                    <div className="text-2xl font-bold uppercase tracking-wider text-red-800">
                      {person.first_name} {person.last_name}
                    </div>
                    <div className="text-sm text-gray-600">{person.nationality}</div>
                  </div>
                </div>

                {/* Status Badge */}
                <div className="mb-6">{renderStatusBadge(person.status)}</div>

                {/* Danger Level */}
                {person.danger_level && <div className="mb-6">{renderDangerLevelBadge(person.danger_level)}</div>}

                {/* Physical Characteristics */}
                <div className="w-full">
                  <h3 className="text-lg font-bold border-b-2 border-red-800 pb-1 mb-3 text-red-800">ФИЗИЧКИ ОПИС</h3>

                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="bg-white p-3 border border-gray-200 shadow-sm">
                      <div className="font-medium text-gray-600">Датум рођења:</div>
                      <div className="font-bold">{new Date(person.date_of_birth).toLocaleDateString("sr-RS")}</div>
                    </div>
                    <div className="bg-white p-3 border border-gray-200 shadow-sm">
                      <div className="font-medium text-gray-600">Висина:</div>
                      <div className="font-bold">{person.height} cm</div>
                    </div>
                    <div className="bg-white p-3 border border-gray-200 shadow-sm">
                      <div className="font-medium text-gray-600">Тежина:</div>
                      <div className="font-bold">{person.weight} kg</div>
                    </div>
                    <div className="bg-white p-3 border border-gray-200 shadow-sm">
                      <div className="font-medium text-gray-600">Боја очију:</div>
                      <div className="font-bold">{person.eye_color || "Непознато"}</div>
                    </div>
                    <div className="bg-white p-3 border border-gray-200 shadow-sm">
                      <div className="font-medium text-gray-600">Боја косе:</div>
                      <div className="font-bold">{person.hair_color || "Непознато"}</div>
                    </div>
                  </div>

                  {/* Last Known Location */}
                  {person.last_known_location && (
                    <div className="mt-4 bg-red-50 p-3 border border-red-200 shadow-sm">
                      <div className="flex items-center space-x-2">
                        <MapPin className="h-4 w-4 text-red-600" />
                        <div className="font-medium text-red-800">Последња познатa локација:</div>
                      </div>
                      <div className="font-bold mt-1 text-red-900">{person.last_known_location}</div>
                    </div>
                  )}
                </div>
              </div>

              {/* Details Section */}
              <div className="p-8">
                {/* Main Header */}
                <div className="mb-6">
                  <h2 className="text-3xl font-bold text-red-900 uppercase">
                    {person.first_name} {person.last_name}
                  </h2>
                  <div className="flex items-center space-x-2 mt-1 text-gray-600">
                    <Clock className="h-4 w-4" />
                    <span>Потерница издата: {new Date(person.created_at).toLocaleDateString("sr-RS")}</span>
                  </div>
                </div>

                {/* Charges and Details */}
                <div className="mb-6">
                  <h3 className="text-lg font-bold border-b-2 border-red-800 pb-1 mb-3 text-red-800">
                    ОПТУЖБЕ И ИНФОРМАЦИЈЕ
                  </h3>

                  <div className="bg-red-50 p-4 border-l-4 border-red-700 mb-4">
                    <h4 className="font-bold text-red-900 mb-1">ТРАЖЕН ЗБОГ:</h4>
                    <p className="font-medium text-red-800">{person.wanted_for}</p>
                  </div>

                  {person.distinguishing_marks && (
                    <div className="bg-gray-50 p-4 border-l-4 border-gray-500 mb-4">
                      <h4 className="font-bold text-gray-800 mb-1">СПЕЦИФИЧНА ОБЕЛЕЖЈА:</h4>
                      <p>{person.distinguishing_marks}</p>
                    </div>
                  )}

                  {/* Additional Information */}
                  <div className="mb-6">
                    <h3 className="text-lg font-bold border-b-2 border-red-800 pb-1 mb-3 text-red-800 mt-6">
                      ДОДАТНЕ ИНФОРМАЦИЈЕ
                    </h3>

                    <div className="space-y-4">{/* Remove Aliases and Additional Info */}</div>
                  </div>

                  {/* Warning Box */}
                  <div className="bg-red-100 border-2 border-red-700 p-4 text-center my-6">
                    <div className="flex justify-center items-center mb-2">
                      <AlertTriangle className="h-6 w-6 text-red-700 mr-2" />
                      <h3 className="text-xl font-bold text-red-900 uppercase">УПОЗОРЕЊЕ</h3>
                    </div>
                    <p className="text-red-800">
                      Ова особа се сматра{" "}
                      {person.danger_level === "extreme" || person.danger_level === "high"
                        ? "ОПАСНОМ"
                        : "потенцијално опасном"}
                      . Не покушавајте да сами приступите овој особи. Уколико имате било какве информације, одмах
                      контактирајте Ресор за безбедносне операције.
                    </p>
                  </div>

                  {/* Contact Information */}
                  <div className="bg-gray-100 border border-gray-300 p-4 text-center mt-6">
                    <h3 className="font-bold text-gray-900 mb-2 uppercase">КОНТАКТ ИНФОРМАЦИЈЕ</h3>
                    <p className="text-gray-900">
                      Ако имате информације о локацији ове особе, молимо вас да одмах контактирате:
                    </p>
                    <p className="font-bold text-red-800 text-lg mt-2">РЕСОР ЗА БЕЗБЕДНОСНЕ ОПЕРАЦИЈЕ</p>
                    <p className="text-gray-900 mt-1">
                      Телефон: <span className="font-bold">011/3456-789</span> | Е-пошта:{" "}
                      <span className="font-bold">potrage@rbo.gov.rs</span>
                    </p>
                    <p className="text-xs text-gray-600 mt-4">
                      Све информације се третирају као поверљиве и могуће их је пружити анонимно.
                    </p>
                  </div>

                  {/* Legal disclaimer */}
                  <div className="mt-10 text-xs text-gray-500">
                    <p>
                      Документ издат од стране Ресора за безбедносне операције Републике Србије. Неовлашћено умножавање,
                      дистрибуција или модификација овог документа је строго забрањена и подлеже законским санкцијама.
                    </p>
                    <p className="mt-1">
                      © {new Date().getFullYear()} Ресор за безбедносне операције, сва права задржана.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
