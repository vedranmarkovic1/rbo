"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { getPersonOfInterestById } from "@/lib/persons-of-interest-service"
import type { PersonOfInterest } from "@/lib/persons-of-interest-service"
import { FileText, Printer, ChevronLeft, AlertCircle, User, Clock } from "lucide-react"
import { BackButton } from "@/components/back-button"
import Link from "next/link"

export default function PersonOfInterestDetailsPage({ params }: { params: { id: string } }) {
  const [person, setPerson] = useState<PersonOfInterest | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const fetchPersonData = async () => {
      try {
        const personData = await getPersonOfInterestById(params.id)
        setPerson(personData)
      } catch (error) {
        console.error("Грешка при учитавању података о особи од интереса:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchPersonData()
  }, [params.id])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-200px)]">
        <div className="text-center">
          <User className="h-10 w-10 mx-auto mb-2 text-muted-foreground animate-pulse" />
          <p className="text-muted-foreground">Учитавање података о особи од интереса...</p>
        </div>
      </div>
    )
  }

  if (!person) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-200px)]">
        <div className="text-center">
          <AlertCircle className="h-10 w-10 mx-auto mb-2 text-red-500" />
          <p className="text-lg font-medium">Особа од интереса није пронађена</p>
          <p className="text-muted-foreground mt-1">Особа са ID {params.id} не постоји у систему</p>
          <Button onClick={() => router.back()} variant="outline" className="mt-4">
            <ChevronLeft className="h-4 w-4 mr-2" /> Назад
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <div className="container mx-auto p-6 space-y-6">
        <div className="flex items-center justify-between">
          <BackButton />
          <div className="flex items-center space-x-2">
            <Button asChild variant="outline" className="border-blue-200 text-blue-700 hover:bg-blue-50">
              <Link href={`/records/persons-of-interest/${person.id}/edit`}>
                <FileText className="h-4 w-4 mr-2" />
                Измени податке
              </Link>
            </Button>
            <Button asChild className="bg-blue-600 hover:bg-blue-700">
              <Link href={`/records/persons-of-interest/${person.id}/print`}>
                <Printer className="h-4 w-4 mr-2" />
                Штампај извештај
              </Link>
            </Button>
          </div>
        </div>

        {/* Person of Interest Card */}
        <Card className="border-0 shadow-2xl bg-white overflow-hidden mx-auto max-w-5xl transform hover:scale-[1.01] transition-all duration-300">
          {/* Header Section with correct emblems */}
          <div className="bg-gradient-to-r from-blue-800 to-blue-900 text-white text-center py-6 border-b-8 border-blue-950">
            <div className="flex justify-between items-center px-8">
              <div className="flex flex-col items-center">
                <img src="/images/design-mode/RBO%20GRB%281%29%281%29.svg" alt="РБО" className="h-16 w-16" />
                <div className="text-xs mt-1 font-medium">РЕСОР ЗА БЕЗБЕДНОСНЕ ОПЕРАЦИЈЕ</div>
              </div>
              <div>
                <h1 className="text-5xl font-bold tracking-tight uppercase">ОСОБА ОД ИНТЕРЕСА</h1>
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
                        alt={person.full_name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                        <User className="h-32 w-32 text-gray-400" />
                      </div>
                    )}
                  </div>
                  <div className="mt-4 text-center">
                    <div className="text-2xl font-bold uppercase tracking-wider text-blue-800">{person.full_name}</div>
                    <div className="text-sm text-gray-600">{person.occupation || "Непознато занимање"}</div>
                  </div>
                </div>

                {/* Status Badges */}
                <div className="flex flex-col gap-2 mb-6 w-full">
                  {person.has_record && (
                    <Badge className="bg-amber-500 hover:bg-amber-600 shadow-sm text-lg px-4 py-1 w-full justify-center">
                      Има досије
                    </Badge>
                  )}
                  {person.has_warrant && (
                    <Badge className="bg-red-500 hover:bg-red-600 shadow-sm text-lg px-4 py-1 w-full justify-center">
                      Има потерницу
                    </Badge>
                  )}
                </div>

                {/* Contact Information */}
                <div className="w-full">
                  <h3 className="text-lg font-bold border-b-2 border-blue-800 pb-1 mb-3 text-blue-800">
                    КОНТАКТ ПОДАЦИ
                  </h3>

                  <div className="space-y-4 text-sm">
                    <div className="bg-white p-3 border border-gray-200 shadow-sm">
                      <div className="font-medium text-gray-600">Адреса:</div>
                      <div className="font-bold">{person.address}</div>
                    </div>
                    <div className="bg-white p-3 border border-gray-200 shadow-sm">
                      <div className="font-medium text-gray-600">Град:</div>
                      <div className="font-bold">{person.city}</div>
                    </div>
                    <div className="bg-white p-3 border border-gray-200 shadow-sm">
                      <div className="font-medium text-gray-600">Држава:</div>
                      <div className="font-bold">{person.country}</div>
                    </div>
                    {person.phone && (
                      <div className="bg-white p-3 border border-gray-200 shadow-sm">
                        <div className="font-medium text-gray-600">Телефон:</div>
                        <div className="font-bold">{person.phone}</div>
                      </div>
                    )}
                    {person.email && (
                      <div className="bg-white p-3 border border-gray-200 shadow-sm">
                        <div className="font-medium text-gray-600">Email:</div>
                        <div className="font-bold">{person.email}</div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Details Section */}
              <div className="p-8">
                {/* Main Header */}
                <div className="mb-6">
                  <h2 className="text-3xl font-bold text-blue-900 uppercase">{person.full_name}</h2>
                  <div className="flex items-center space-x-2 mt-1 text-gray-600">
                    <Clock className="h-4 w-4" />
                    <span>Досије креиран: {new Date(person.created_at).toLocaleDateString("sr-RS")}</span>
                  </div>
                </div>

                {/* Details */}
                <div className="mb-6">
                  <h3 className="text-lg font-bold border-b-2 border-blue-800 pb-1 mb-3 text-blue-800">
                    ОСНОВНЕ ИНФОРМАЦИЈЕ
                  </h3>

                  {person.date_of_birth && (
                    <div className="bg-blue-50 p-4 border-l-4 border-blue-700 mb-4">
                      <h4 className="font-bold text-blue-900 mb-1">ДАТУМ РОЂЕЊА:</h4>
                      <p className="font-medium text-blue-800">
                        {new Date(person.date_of_birth).toLocaleDateString("sr-RS")}
                      </p>
                    </div>
                  )}

                  {person.social_accounts && (
                    <div className="bg-gray-50 p-4 border-l-4 border-gray-500 mb-4">
                      <h4 className="font-bold text-gray-800 mb-1">ДРУШТВЕНЕ МРЕЖЕ:</h4>
                      <p>{person.social_accounts}</p>
                    </div>
                  )}

                  {/* Additional Information */}
                  <div className="mb-6">
                    <h3 className="text-lg font-bold border-b-2 border-blue-800 pb-1 mb-3 text-blue-800 mt-6">
                      ДОДАТНЕ ИНФОРМАЦИЈЕ
                    </h3>

                    <div className="space-y-4">
                      {person.reason_for_interest && (
                        <div>
                          <h4 className="font-bold text-gray-900">Разлог интересовања:</h4>
                          <div className="prose">
                            <p>{person.reason_for_interest}</p>
                          </div>
                        </div>
                      )}

                      {person.notes && (
                        <div>
                          <h4 className="font-bold text-gray-900">Напомене:</h4>
                          <div className="prose">
                            <p>{person.notes}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Warning Box */}
                  {(person.has_record || person.has_warrant) && (
                    <div className="bg-amber-100 border-2 border-amber-700 p-4 text-center my-6">
                      <div className="flex justify-center items-center mb-2">
                        <AlertCircle className="h-6 w-6 text-amber-700 mr-2" />
                        <h3 className="text-xl font-bold text-amber-900 uppercase">УПОЗОРЕЊЕ</h3>
                      </div>
                      <p className="text-amber-800">
                        Ова особа {person.has_warrant ? "има активну потерницу" : "има досије"}. Потребно је поступати
                        са опрезом и у складу са процедурама. Уколико имате било какве информације, одмах контактирајте
                        Ресор за безбедносне операције.
                      </p>
                    </div>
                  )}

                  {/* Contact Information */}
                  <div className="bg-gray-100 border border-gray-300 p-4 text-center mt-6">
                    <h3 className="font-bold text-gray-900 mb-2 uppercase">КОНТАКТ ИНФОРМАЦИЈЕ</h3>
                    <p className="text-gray-900">За додатне информације о овој особи, молимо вас да контактирате:</p>
                    <p className="font-bold text-blue-800 text-lg mt-2">РЕСОР ЗА БЕЗБЕДНОСНЕ ОПЕРАЦИЈЕ</p>
                    <p className="text-gray-900 mt-1">
                      Телефон: <span className="font-bold">011/3456-789</span> | Е-пошта:{" "}
                      <span className="font-bold">info@rbo.gov.rs</span>
                    </p>
                    <p className="text-xs text-gray-600 mt-4">
                      Све информације се третирају као поверљиве и у складу са законом о заштити података о личности.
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
