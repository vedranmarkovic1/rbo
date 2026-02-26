"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Edit, Printer, Trash2, User } from "lucide-react"
import { getPersonRecord, deletePersonRecord, type PersonRecord } from "@/lib/persons-registry-service"

export default function PersonDetailsPage({ params }: { params: { id: string } }) {
  const router = useRouter()
  const [person, setPerson] = useState<PersonRecord | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadPerson = async () => {
      if (params.id === "new" || params.id === "edit") {
        setLoading(false)
        return
      }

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

  const handleDelete = async () => {
    if (confirm("Да ли сте сигурни да желите да обришете овај запис?")) {
      try {
        await deletePersonRecord(params.id)
        router.push("/records/registry")
      } catch (error) {
        console.error("Грешка при брисању:", error)
      }
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-100 p-6 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Учитавање података...</p>
        </div>
      </div>
    )
  }

  if (!person) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-100 p-6 flex items-center justify-center">
        <div className="text-center">
          <p className="text-xl text-red-600">Особа није пронађена!</p>
          <Link href="/records/registry" className="mt-4 inline-block">
            <Button>Повратак на листу</Button>
          </Link>
        </div>
      </div>
    )
  }

  const fullName = `${person.first_name} ${person.middle_name ? person.middle_name + " " : ""}${person.last_name}`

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
            <div className="flex-1">
              <h1 className="text-3xl font-bold">{fullName}</h1>
              <p className="text-blue-100 mt-1">
                {person.id_card_number ? `Број личне карте: ${person.id_card_number}` : "Детаљи особе"}
              </p>
            </div>
            <div className="flex space-x-2">
              <Link href={`/records/registry/${person.id}/edit`}>
                <Button variant="outline" className="bg-white/10 hover:bg-white/20 text-white border-white/20">
                  <Edit className="h-4 w-4 mr-2" />
                  Измени
                </Button>
              </Link>
              <Link href={`/records/registry/${person.id}/print`}>
                <Button variant="outline" className="bg-white/10 hover:bg-white/20 text-white border-white/20">
                  <Printer className="h-4 w-4 mr-2" />
                  Штампај
                </Button>
              </Link>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Лева колона - слика и основни подаци */}
          <div className="md:col-span-1 space-y-6">
            {/* Слика */}
            <Card>
              <CardContent className="p-4 flex justify-center">
                <div className="w-full aspect-square rounded-lg overflow-hidden bg-gray-100 flex items-center justify-center">
                  {person.photo_url ? (
                    <img
                      src={person.photo_url || "/placeholder.svg"}
                      alt={fullName}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.currentTarget.src = "/placeholder.svg?height=300&width=300"
                      }}
                    />
                  ) : (
                    <User className="h-24 w-24 text-gray-400" />
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Основни подаци */}
            <Card>
              <CardHeader>
                <CardTitle>Основни подаци</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="grid grid-cols-2">
                  <div className="text-sm text-gray-500">Име:</div>
                  <div>{person.first_name}</div>
                </div>
                <div className="grid grid-cols-2">
                  <div className="text-sm text-gray-500">Презиме:</div>
                  <div>{person.last_name}</div>
                </div>
                {person.middle_name && (
                  <div className="grid grid-cols-2">
                    <div className="text-sm text-gray-500">Средње име:</div>
                    <div>{person.middle_name}</div>
                  </div>
                )}
                <div className="grid grid-cols-2">
                  <div className="text-sm text-gray-500">Пол:</div>
                  <div>{person.gender || "Није унето"}</div>
                </div>
                <div className="grid grid-cols-2">
                  <div className="text-sm text-gray-500">Датум рођења:</div>
                  <div>
                    {person.date_of_birth ? new Date(person.date_of_birth).toLocaleDateString("sr-RS") : "Није унето"}
                  </div>
                </div>
                <div className="grid grid-cols-2">
                  <div className="text-sm text-gray-500">Место рођења:</div>
                  <div>{person.place_of_birth || "Није унето"}</div>
                </div>
                <div className="grid grid-cols-2">
                  <div className="text-sm text-gray-500">Држављанство:</div>
                  <div>{person.citizenship || "Није унето"}</div>
                </div>
                <div className="grid grid-cols-2">
                  <div className="text-sm text-gray-500">Брачни статус:</div>
                  <div>{person.marital_status || "Није унето"}</div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Десна колона - остали подаци */}
          <div className="md:col-span-2 space-y-6">
            {/* Контакт подаци */}
            <Card>
              <CardHeader>
                <CardTitle>Контакт подаци</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="grid grid-cols-3">
                  <div className="text-sm text-gray-500">Адреса:</div>
                  <div className="col-span-2">{person.address || "Није унето"}</div>
                </div>
                <div className="grid grid-cols-3">
                  <div className="text-sm text-gray-500">Град:</div>
                  <div className="col-span-2">{person.city || "Није унето"}</div>
                </div>
                <div className="grid grid-cols-3">
                  <div className="text-sm text-gray-500">Поштански број:</div>
                  <div className="col-span-2">{person.postal_code || "Није унето"}</div>
                </div>
                <div className="grid grid-cols-3">
                  <div className="text-sm text-gray-500">Телефон:</div>
                  <div className="col-span-2">{person.phone || "Није унето"}</div>
                </div>
                <div className="grid grid-cols-3">
                  <div className="text-sm text-gray-500">Е-пошта:</div>
                  <div className="col-span-2">{person.email || "Није унето"}</div>
                </div>
              </CardContent>
            </Card>

            {/* Документи */}
            <Card>
              <CardHeader>
                <CardTitle>Документи</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="grid grid-cols-3">
                  <div className="text-sm text-gray-500">Број личне карте / пасоша:</div>
                  <div className="col-span-2 font-mono">{person.document_number || "Није унето"}</div>
                </div>
                <div className="grid grid-cols-3">
                  <div className="text-sm text-gray-500">Место издавања:</div>
                  <div className="col-span-2">{person.document_issue_place || "Није унето"}</div>
                </div>
                <div className="grid grid-cols-3">
                  <div className="text-sm text-gray-500">Датум издавања:</div>
                  <div className="col-span-2">
                    {person.document_issue_date
                      ? new Date(person.document_issue_date).toLocaleDateString("sr-RS")
                      : "Није унето"}
                  </div>
                </div>
                <div className="grid grid-cols-3">
                  <div className="text-sm text-gray-500">Важи до:</div>
                  <div className="col-span-2">
                    {person.document_expiry_date
                      ? new Date(person.document_expiry_date).toLocaleDateString("sr-RS")
                      : "Није унето"}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Додатни подаци */}
            <Card>
              <CardHeader>
                <CardTitle>Додатни подаци</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="grid grid-cols-3">
                  <div className="text-sm text-gray-500">Занимање:</div>
                  <div className="col-span-2">{person.occupation || "Није унето"}</div>
                </div>
                <div className="grid grid-cols-3">
                  <div className="text-sm text-gray-500">Образовање:</div>
                  <div className="col-span-2 whitespace-pre-line">{person.education || "Није унето"}</div>
                </div>
              </CardContent>
            </Card>

            {/* Системски подаци */}
            <Card>
              <CardHeader>
                <CardTitle>Системски подаци</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="grid grid-cols-3">
                  <div className="text-sm text-gray-500">ID записа:</div>
                  <div className="col-span-2 font-mono text-sm">{person.id}</div>
                </div>
                <div className="grid grid-cols-3">
                  <div className="text-sm text-gray-500">Креирано:</div>
                  <div className="col-span-2">
                    {person.created_at ? new Date(person.created_at).toLocaleString("sr-RS") : "Није познато"}
                  </div>
                </div>
                <div className="grid grid-cols-3">
                  <div className="text-sm text-gray-500">Последња измена:</div>
                  <div className="col-span-2">
                    {person.updated_at ? new Date(person.updated_at).toLocaleString("sr-RS") : "Није познато"}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Дугмад за акције */}
        <div className="flex justify-end space-x-4">
          <Button variant="destructive" onClick={handleDelete}>
            <Trash2 className="h-4 w-4 mr-2" />
            Обриши запис
          </Button>
        </div>
      </div>
    </div>
  )
}
