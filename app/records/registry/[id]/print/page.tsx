"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Printer } from "lucide-react"
import { getPersonRecord, type PersonRecord } from "@/lib/persons-registry-service"

export default function PersonPrintPage({ params }: { params: { id: string } }) {
  const router = useRouter()
  const [person, setPerson] = useState<PersonRecord | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadPerson = async () => {
      try {
        setLoading(true)
        const data = await getPersonRecord(params.id)
        setPerson(data)
      } catch (error) {
        console.error("Грешка при учитавању особе:", error)
      } finally {
        setLoading(false)
      }
    }

    loadPerson()
  }, [params.id])

  const handlePrint = () => {
    window.print()
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-white p-6 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Учитавање података...</p>
        </div>
      </div>
    )
  }

  if (!person) {
    return (
      <div className="min-h-screen bg-white p-6 flex items-center justify-center">
        <div className="text-center">
          <p className="text-xl text-red-600">Особа није пронађена!</p>
          <Button onClick={() => router.back()} className="mt-4">
            Повратак
          </Button>
        </div>
      </div>
    )
  }

  const fullName = `${person.first_name} ${person.middle_name ? person.middle_name + " " : ""}${person.last_name}`

  return (
    <>
      <style jsx global>{`
        @media print {
          body { margin: 0; }
          .no-print { display: none !important; }
          .print-page { 
            width: 210mm; 
            min-height: 297mm; 
            margin: 0; 
            padding: 20mm;
            font-size: 12pt;
            line-height: 1.4;
          }
        }
        @page {
          size: A4;
          margin: 0;
        }
      `}</style>

      <div className="bg-white min-h-screen">
        {/* Контроле за штампу - видљиве само на екрану */}
        <div className="print:hidden bg-blue-50 p-4 flex justify-between items-center">
          <Button variant="outline" onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Назад
          </Button>
          <Button onClick={handlePrint}>
            <Printer className="h-4 w-4 mr-2" />
            Штампај
          </Button>
        </div>

        {/* Садржај за штампу */}
        <div className="print-page max-w-4xl mx-auto p-8 print:p-0">
          {/* Заглавље */}
          <div className="text-center mb-8 border-b-2 border-blue-800 pb-6">
            <div className="flex items-center justify-between mb-4">
              <img src="/images/design-mode/RBO%20GRB%281%29%281%29.svg" alt="Грб РБО" className="w-16 h-16" />
              <div className="text-center flex-1">
                <h1 className="text-2xl font-bold text-blue-800 mb-2">РЕСОР ЗА БЕЗБЕДНОСНЕ ОПЕРАЦИЈЕ</h1>
                <h2 className="text-xl font-semibold text-blue-700">РЕГИСТАР ОСОБА</h2>
              </div>
              <img src="/images/design-mode/RBO%20GRB%281%29%281%29.svg" alt="Грб РБО" className="w-16 h-16" />
            </div>
          </div>

          {/* Основни подаци */}
          <div className="mb-6">
            <h3 className="text-lg font-bold text-blue-800 mb-4 border-b border-gray-300 pb-2">{fullName}</h3>

            <div className="flex gap-8">
              {/* Лева колона */}
              <div className="flex-1">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <strong>Име:</strong> {person.first_name}
                  </div>
                  <div>
                    <strong>Презиме:</strong> {person.last_name}
                  </div>
                  {person.middle_name && (
                    <div className="col-span-2">
                      <strong>Средње име:</strong> {person.middle_name}
                    </div>
                  )}
                  {person.id_card_number && (
                    <div>
                      <strong>Број личне карте:</strong> {person.id_card_number}
                    </div>
                  )}
                  {person.gender && (
                    <div>
                      <strong>Пол:</strong> {person.gender}
                    </div>
                  )}
                  {person.date_of_birth && (
                    <div>
                      <strong>Датум рођења:</strong> {new Date(person.date_of_birth).toLocaleDateString("sr-RS")}
                    </div>
                  )}
                  {person.place_of_birth && (
                    <div>
                      <strong>Место рођења:</strong> {person.place_of_birth}
                    </div>
                  )}
                  {person.citizenship && (
                    <div>
                      <strong>Држављанство:</strong> {person.citizenship}
                    </div>
                  )}
                  {person.marital_status && (
                    <div>
                      <strong>Брачни статус:</strong> {person.marital_status}
                    </div>
                  )}
                </div>
              </div>

              {/* Слика */}
              <div className="w-32">
                {person.photo_url ? (
                  <img
                    src={person.photo_url || "/placeholder.svg"}
                    alt={fullName}
                    className="w-32 h-40 object-cover border-2 border-gray-300"
                  />
                ) : (
                  <div className="w-32 h-40 border-2 border-gray-300 flex items-center justify-center bg-gray-100">
                    <span className="text-gray-500 text-xs">Нема слике</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Контакт подаци */}
          <div className="mb-6">
            <h4 className="font-bold text-blue-800 mb-3 border-b border-gray-300 pb-1">КОНТАКТ ПОДАЦИ</h4>
            <div className="grid grid-cols-2 gap-4 text-sm">
              {person.address && (
                <div>
                  <strong>Адреса:</strong> {person.address}
                </div>
              )}
              {person.city && (
                <div>
                  <strong>Град:</strong> {person.city}
                </div>
              )}
              {person.postal_code && (
                <div>
                  <strong>Поштански број:</strong> {person.postal_code}
                </div>
              )}
              {person.phone && (
                <div>
                  <strong>Телефон:</strong> {person.phone}
                </div>
              )}
              {person.email && (
                <div className="col-span-2">
                  <strong>Е-пошта:</strong> {person.email}
                </div>
              )}
            </div>
          </div>

          {/* Документи */}
          {(person.document_number ||
            person.document_issue_date ||
            person.document_issue_place ||
            person.document_expiry_date) && (
            <div className="mb-6">
              <h4 className="font-bold text-blue-800 mb-3 border-b border-gray-300 pb-1">ДОКУМЕНТИ</h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                {person.document_number && (
                  <div>
                    <strong>Број документа:</strong> {person.document_number}
                  </div>
                )}
                {person.document_issue_place && (
                  <div>
                    <strong>Место издавања:</strong> {person.document_issue_place}
                  </div>
                )}
                {person.document_issue_date && (
                  <div>
                    <strong>Датум издавања:</strong> {new Date(person.document_issue_date).toLocaleDateString("sr-RS")}
                  </div>
                )}
                {person.document_expiry_date && (
                  <div>
                    <strong>Важи до:</strong> {new Date(person.document_expiry_date).toLocaleDateString("sr-RS")}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Додатни подаци */}
          <div className="mb-6">
            <h4 className="font-bold text-blue-800 mb-3 border-b border-gray-300 pb-1">ДОДАТНИ ПОДАЦИ</h4>
            <div className="grid grid-cols-2 gap-4 text-sm">
              {person.occupation && (
                <div>
                  <strong>Занимање:</strong> {person.occupation}
                </div>
              )}
              {person.education && (
                <div className="col-span-2">
                  <strong>Образовање:</strong>
                  <div className="whitespace-pre-wrap mt-1">{person.education}</div>
                </div>
              )}
            </div>
          </div>

          {/* Подножје */}
          <div className="mt-12 pt-6 border-t-2 border-blue-800">
            <div className="flex justify-between items-end text-sm">
              <div>
                <p>
                  <strong>Датум штампе:</strong> {new Date().toLocaleDateString("sr-RS")}{" "}
                  {new Date().toLocaleTimeString("sr-RS")}
                </p>
                <p>
                  <strong>Документ број:</strong> РБО-РО-{person.id?.slice(-6)}
                </p>
              </div>
              <div className="text-center">
                <div className="border-b border-black w-48 mb-2"></div>
                <p>Потпис овлашћеног лица</p>
              </div>
            </div>
          </div>

          {/* Напомена */}
          <div className="mt-6 text-xs text-gray-600 text-center">
            <p>Овај документ је генерисан аутоматски из система РБО</p>
            <p>За додатне информације контактирајте Ресор за безбедносне операције</p>
          </div>
        </div>
      </div>
    </>
  )
}
