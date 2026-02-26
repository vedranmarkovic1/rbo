"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Plus, Search, Filter, Eye, Edit, User, Clock, Building2, ShieldAlert, Trash2 } from "lucide-react"
import Link from "next/link"
import { toast } from "sonner"

interface PersonOfInterest {
  id: string
  first_name: string
  last_name: string
  date_of_birth?: string
  nationality?: string
  occupation?: string
  reason: string
  priority_level: string
  status: string
  photo_url?: string
  created_at: string
}

export default function PersonsOfInterestPage() {
  const [persons, setPersons] = useState<PersonOfInterest[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [priorityFilter, setPriorityFilter] = useState("all")

  useEffect(() => {
    fetchPersons()
  }, [statusFilter, priorityFilter])

  const fetchPersons = async () => {
    try {
      const params = new URLSearchParams()
      if (statusFilter !== "all") params.append("status", statusFilter)
      if (priorityFilter !== "all") params.append("priority", priorityFilter)

      const response = await fetch(`/api/persons-of-interest?${params}`)
      if (response.ok) {
        const data = await response.json()
        setPersons(data)
      }
    } catch (error) {
      console.error("Грешка при преузимању података:", error)
      toast.error("Неуспешно преузимање података из базе.")
    } finally {
      setLoading(false)
    }
  }

  // NOVA FUNKCIJA ZA BRISANJE
  const handleDelete = async (id: string) => {
    if (!confirm("Да ли сте сигурни да желите трајно да обришете овај запис из базе података?")) {
      return
    }

    try {
      const response = await fetch(`/api/persons-of-interest/${id}`, {
        method: "DELETE",
      })

      if (response.ok) {
        setPersons((prev) => prev.filter((p) => p.id !== id))
        toast.success("Запис је успешно уклоњен из система.")
      } else {
        toast.error("Грешка приликом брисања записа.")
      }
    } catch (error) {
      console.error("Грешка:", error)
      toast.error("Системска грешка при брисању.")
    }
  }

  const filteredPersons = persons.filter(
    (person) =>
      `${person.first_name} ${person.last_name}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
      person.reason.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const getPriorityBadge = (priority: string) => {
    const base = "rounded-none uppercase text-[10px] font-black px-2 py-0.5 border"
    switch (priority) {
      case "high":
        return <Badge className={`${base} bg-red-100 text-red-700 border-red-200`}>Висок</Badge>
      case "medium":
        return <Badge className={`${base} bg-amber-100 text-amber-700 border-amber-200`}>Средњи</Badge>
      case "low":
        return <Badge className={`${base} bg-emerald-100 text-emerald-700 border-emerald-200`}>Низак</Badge>
      default:
        return <Badge className={`${base} bg-gray-100 text-gray-700 border-gray-200`}>Низак</Badge>
    }
  }

  const getStatusBadge = (status: string) => {
    const base = "rounded-none uppercase text-[10px] font-black px-2 py-0.5 border"
    switch (status) {
      case "active":
        return <Badge className={`${base} bg-blue-600 text-white border-blue-700`}>Активан</Badge>
      case "resolved":
        return <Badge className={`${base} bg-gray-100 text-gray-600 border-gray-300`}>Решен</Badge>
      default:
        return <Badge className={`${base} bg-blue-600 text-white border-blue-700`}>Активан</Badge>
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-[#f8f9fa]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-[#003366] mx-auto mb-4"></div>
          <p className="text-[10px] font-black uppercase text-gray-500 tracking-widest">Системска провера базе...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#f8f9fa] pb-12">
      <div className="bg-[#003366] text-white p-6 shadow-md mb-8">
        <div className="container mx-auto flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div className="bg-white p-2 rounded-sm shadow-inner">
              <Building2 className="h-8 w-8 text-[#003366]" />
            </div>
            <div>
              <p className="text-[10px] font-bold tracking-[0.2em] opacity-80 uppercase italic">Обавештајни сектор</p>
              <h1 className="text-2xl font-black uppercase tracking-tight">Особе од интереса</h1>
            </div>
          </div>
          <Link href="/records/persons-of-interest/new">
            <Button className="bg-red-600 hover:bg-red-700 text-white rounded-none uppercase font-black text-xs h-10 px-6 border-b-4 border-red-800 active:border-0 transition-all shadow-lg">
              <Plus className="h-4 w-4 mr-2" />
              Додај нову особу
            </Button>
          </Link>
        </div>
      </div>

      <div className="container mx-auto px-6">
        <Card className="mb-8 rounded-none border-gray-300 shadow-sm overflow-hidden">
          <div className="bg-[#f1f3f5] border-b border-gray-200 px-4 py-2 flex items-center gap-2">
            <Filter className="h-3 w-3 text-[#003366]" />
            <span className="text-[10px] font-black uppercase text-gray-600 tracking-widest">Параметри претраге</span>
          </div>
          <CardContent className="p-4 flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Претрага по имену, презимену или основу..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 rounded-none border-gray-300 h-10 uppercase text-xs font-bold"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full md:w-48 rounded-none border-gray-300 text-xs font-bold uppercase">
                <SelectValue placeholder="Статус" />
              </SelectTrigger>
              <SelectContent className="rounded-none">
                <SelectItem value="all" className="uppercase font-bold text-xs">Сви статуси</SelectItem>
                <SelectItem value="active" className="uppercase font-bold text-xs">Активан</SelectItem>
                <SelectItem value="resolved" className="uppercase font-bold text-xs">Решен</SelectItem>
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPersons.map((person) => (
            <Card
              key={person.id}
              className="rounded-none border-gray-300 shadow-sm hover:shadow-md transition-all bg-white overflow-hidden border-t-4 border-t-[#003366]"
            >
              <CardHeader className="pb-3 bg-gray-50/50 relative">
                {/* DUGME ZA BRISANJE NA KARTICI */}
                <button 
                  onClick={() => handleDelete(person.id)}
                  className="absolute top-2 right-2 p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors rounded-none border border-transparent hover:border-red-200"
                  title="Обриши запис"
                >
                  <Trash2 className="h-4 w-4" />
                </button>

                <div className="flex items-start space-x-3">
                  <Avatar className="h-14 w-14 rounded-none border-2 border-white shadow-sm">
                    <AvatarImage src={person.photo_url || "/placeholder.svg"} className="object-cover" />
                    <AvatarFallback className="bg-[#003366] text-white rounded-none font-black uppercase">
                      {person.first_name[0]}{person.last_name[0]}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <CardTitle className="text-base font-black text-[#003366] uppercase leading-tight">
                      {person.first_name} {person.last_name}
                    </CardTitle>
                    <CardDescription className="flex items-center gap-1 text-[10px] font-bold text-gray-500 uppercase mt-1">
                      <Clock className="h-3 w-3" />
                      {new Date(person.created_at).toLocaleDateString("sr-RS")}
                    </CardDescription>
                  </div>
                </div>
                <div className="flex gap-1 mt-3">
                  {getPriorityBadge(person.priority_level)}
                  {getStatusBadge(person.status)}
                </div>
              </CardHeader>
              
              <CardContent className="pt-4 border-t border-gray-100">
                <div className="space-y-2 text-[11px] uppercase tracking-tight">
                  <div className="flex justify-between border-b border-dotted pb-1">
                    <span className="font-black text-gray-400 italic text-[10px]">Занимање:</span>
                    <span className="font-bold text-gray-700">{person.occupation || "Непознато"}</span>
                  </div>
                  <div className="mt-2 p-2 bg-gray-50 border-l-2 border-red-500">
                    <span className="font-black text-[9px] text-red-600 block mb-1">Основа интереса:</span>
                    <p className="text-gray-700 font-medium leading-relaxed line-clamp-2 italic">"{person.reason}"</p>
                  </div>
                </div>

                <div className="flex gap-2 mt-4">
                  <Link href={`/records/persons-of-interest/${person.id}`} className="flex-1">
                    <Button variant="outline" className="w-full rounded-none border-gray-300 text-[10px] font-black uppercase h-8">
                      <Eye className="h-3 w-3 mr-1" /> Досије
                    </Button>
                  </Link>
                  <Link href={`/records/persons-of-interest/${person.id}/edit`} className="flex-1">
                    <Button variant="outline" className="w-full rounded-none border-gray-300 text-[10px] font-black uppercase h-8">
                      <Edit className="h-3 w-3 mr-1" /> Измени
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredPersons.length === 0 && (
          <div className="text-center py-20 border-2 border-dashed border-gray-200">
            <p className="text-[10px] font-black uppercase text-gray-400">Нема пронађених записа у централној бази.</p>
          </div>
        )}
      </div>
    </div>
  )
}
