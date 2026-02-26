"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { getPersonOfInterestById } from "@/lib/persons-of-interest-service"
import type { PersonOfInterest } from "@/lib/persons-of-interest-service"
import { Button } from "@/components/ui/button"
import { Printer, ArrowLeft, Shield, AlertTriangle } from "lucide-react"
import Image from "next/image"

export default function PersonOfInterestPrintPage({ params }: { params: { id: string } }) {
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

  const handlePrint = () => {
    window.print()
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-orange-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Учитавање...</p>
        </div>
      </div>
    )
  }

  if (!person) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 text-xl">Особа од интереса није пронађена</p>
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
        <div className="shadow-none border-2 border-black">
          <div className="p-4">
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
              <h1 className="text-lg font-bold text-orange-600 mt-2">ОСОБА ОД ИНТЕРЕСА</h1>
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
                    {person.date_of_birth && (
                      <p>
                        <strong>Датум рођења:</strong>{" "}
                        {new Date(person.date_of_birth).toLocaleDateString("sr-RS")}
                      </p>
                    )}
                    {person.place_of_birth && (
                      <p>
                        <strong>Место рођења:</strong> {person.place_of_birth}
                      </p>
                    )}
                    <p>
                      <strong>Држављанство:</strong> {person.nationality || "Непознато"}
                    </p>
                    {person.id_number && (
                      <p>
                        <strong>ЈМБГ:</strong> {person.id_number}
                      </p>
                    )}
                    {person.occupation && (
                      <p>
                        <strong>Занимање:</strong> {person.occupation}
                      </p>
                    )}
                    {person.address && (
                      <p>
                        <strong>Адреса:</strong> {person.address}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-bold mb-2">РАЗЛОГ ИНТЕРЕСОВАЊА:</h3>
                  <p className="text-xs">{person.reason || "Нема података"}</p>
                </div>

                {person.description && (
                  <div>
                    <h3 className="text-sm font-bold mb-2">ОПИС:</h3>
                    <p className="text-xs">{person.description}</p>
                  </div>
                )}

                {person.notes && (
                  <div>
                    <h3 className="text-sm font-bold mb-2">НАПОМЕНЕ:</h3>
                    <p className="text-xs">{person.notes}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Priority and Status */}
            <div className="mt-4 pt-3 border-t border-black grid grid-cols-2 gap-4 text-xs">
              <div>
                <p>
                  <strong>Приоритет:</strong>
                </p>
                <div
                  className={`inline-block px-2 py-1 rounded text-white text-xs font-bold mt-1 ${
                    person.priority_level === "high"
                      ? "bg-red-600"
                      : person.priority_level === "medium"
                        ? "bg-orange-500"
                        : "bg-green-600"
                  }`}
                >
                  {person.priority_level === "high"
                    ? "ВИСОК"
                    : person.priority_level === "medium"
                      ? "СРЕДЊИ"
                      : "НИЗАК"}
                </div>
              </div>
              <div>
                <p>
                  <strong>Статус:</strong>
                </p>
                <div
                  className={`inline-block px-2 py-1 rounded text-white text-xs font-bold mt-1 ${
                    person.resolved ? "bg-green-600" : "bg-orange-600"
                  }`}
                >
                  {person.resolved ? "РЕШЕН" : "АКТИВАН"}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="mt-4 pt-3 border-t border-black">
              <div className="text-center">
                <p className="text-xs font-bold">
                  У случају уочавања наведене особе, службеник је дужан да је упути на информативни разговор.
                </p>
                <p className="text-xs mt-2">
                  Контакт: 192 | РБО: +381 63 815 8030 | vedran.markovic.rbo@gmail.com
                </p>
              </div>
            </div>

            {/* Print Date */}
            <div className="mt-4 pt-2 border-t border-gray-300 text-right">
              <p className="text-xs text-gray-500">
                Штампано: {new Date().toLocaleDateString("sr-RS")} у{" "}
                {new Date().toLocaleTimeString("sr-RS")}
              </p>
            </div>

            {/* Signature Line */}
            <div className="mt-8">
              <hr className="border-black mb-2" />
              <p className="text-center text-xs font-bold">
                НАЧЕЛНИК РЕСОРА ЗА БЕЗБЕДНОСНЕ ОПЕРАЦИЈЕ
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
