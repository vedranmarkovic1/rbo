"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Search, Plus, Users, Eye, Edit, Trash2, Filter, ShieldCheck, Landmark } from "lucide-react"
import {
  getPersonRecords,
  getPersonStats,
  deletePersonRecord,
  type PersonRecord,
  type PersonFilters,
} from "@/lib/persons-registry-service"

export default function PersonsRegistryPage() {
  const [persons, setPersons] = useState<PersonRecord[]>([])
  const [stats, setStats] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState<PersonFilters>({
    limit: 50,
    offset: 0,
  })
  const [searchTerm, setSearchTerm] = useState("")
  const [cities, setCities] = useState<string[]>([])

  useEffect(() => {
    loadPersons()
    loadStats()
  }, [filters])

  const loadPersons = async () => {
    try {
      setLoading(true)
      const data = await getPersonRecords(filters)
      setPersons(data)
      const uniqueCities = Array.from(new Set(data.map((p) => p.city).filter(Boolean) as string[]))
      setCities(uniqueCities)
    } catch (error) {
      console.error("Грешка при учитавању регистра:", error)
    } finally {
      setLoading(false)
    }
  }

  const loadStats = async () => {
    try {
      const statsData = await getPersonStats()
      setStats(statsData)
    } catch (error) {
      console.error("Грешка при учитавању статистика:", error)
    }
  }

  const handleSearch = () => {
    setFilters((prev) => ({
      ...prev,
      search: searchTerm,
      offset: 0,
    }))
  }

  const handleDelete = async (id: string) => {
    if (confirm("Да ли сте сигурни да желите да обришете овај запис из званичне евиденције?")) {
      try {
        await deletePersonRecord(id)
        loadPersons()
      } catch (error) {
        console.error("Грешка при брисању:", error)
      }
    }
  }

  return (
    <div className="space-y-6 pb-10">
      {/* Административно Заглавље */}
      <div className="bg-white border border-slate-300 shadow-sm rounded-none p-6 border-l-8 border-l-[#003366]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Landmark className="h-5 w-5 text-[#003366]" />
              <span className="text-xs font-bold text-[#003366] uppercase tracking-widest">Државна администрација</span>
            </div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight uppercase">Централни регистар особа</h1>
            <p className="text-slate-500 text-sm font-medium mt-1 uppercase tracking-tighter">
              Република Србија • Јединствена база података цивилних лица
            </p>
          </div>
          <Link href="/records/registry/new">
            <Button className="bg-[#003366] hover:bg-[#002244] text-white rounded-none px-6 font-bold uppercase text-xs tracking-widest h-12">
              <Plus className="h-4 w-4 mr-2" />
              Додај нови запис
            </Button>
          </Link>
        </div>
      </div>

      {/* Кључне Статистике */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[
            { label: "Укупно у бази", value: stats.totalPersons, color: "border-slate-800" },
            { label: "Мушки пол", value: stats.genderStats["мушки"] || 0, color: "border-blue-600" },
            { label: "Женски пол", value: stats.genderStats["женски"] || 0, color: "border-rose-600" },
            { label: "Региони/Градови", value: Object.keys(stats.cityStats).length, color: "border-emerald-600" },
          ].map((item, i) => (
            <Card key={i} className={`rounded-none border-t-0 border-r-0 border-b-0 border-l-4 ${item.color} shadow-sm bg-white`}>
              <CardHeader className="pb-2">
                <CardTitle className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">{item.label}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-black text-slate-900">{item.value}</div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Претрага и Филтри */}
      <Card className="rounded-none border-slate-300 shadow-sm overflow-hidden">
        <CardHeader className="bg-slate-50 border-b py-3">
          <CardTitle className="text-xs font-bold uppercase tracking-tight flex items-center gap-2 text-slate-700">
            <Filter className="h-4 w-4" /> Параметри филтрирања евиденције
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-2 flex gap-2">
              <Input
                placeholder="Претрага по имену, презимену или ЈМБГ..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="rounded-none border-slate-300 focus-visible:ring-[#003366]"
              />
              <Button onClick={handleSearch} className="bg-slate-800 hover:bg-black rounded-none px-4">
                <Search className="h-4 w-4" />
              </Button>
            </div>

            <Select onValueChange={(value) => setFilters(p => ({...p, gender: value === "all" ? undefined : value}))}>
              <SelectTrigger className="rounded-none border-slate-300">
                <SelectValue placeholder="Пол" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Сви полови</SelectItem>
                <SelectItem value="мушки">Мушки</SelectItem>
                <SelectItem value="женски">Женски</SelectItem>
              </SelectContent>
            </Select>

            <Select onValueChange={(value) => setFilters(p => ({...p, city: value === "all" ? undefined : value}))}>
              <SelectTrigger className="rounded-none border-slate-300">
                <SelectValue placeholder="Изабери град" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Сви градови</SelectItem>
                {cities.map((city) => (
                  <SelectItem key={city} value={city}>{city}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Табела са подацима */}
      <Card className="rounded-none border-slate-300 shadow-sm">
        <CardHeader className="border-b bg-slate-50 py-4 flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-sm font-black uppercase text-slate-800">Званични извод из регистра</CardTitle>
            <CardDescription className="text-[11px] uppercase font-bold text-slate-400 mt-1">Приказ важећих записа у систему</CardDescription>
          </div>
          <ShieldCheck className="h-6 w-6 text-slate-300" />
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#003366]"></div>
              <p className="mt-4 text-xs font-bold text-slate-500 uppercase tracking-widest">Приступ бази података...</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-100 hover:bg-slate-100 border-b-2 border-slate-200">
                  <TableHead className="text-[11px] font-black text-slate-600 uppercase">Име и презиме</TableHead>
                  <TableHead className="text-[11px] font-black text-slate-600 uppercase">Број документа</TableHead>
                  <TableHead className="text-[11px] font-black text-slate-600 uppercase">Датум рођења</TableHead>
                  <TableHead className="text-[11px] font-black text-slate-600 uppercase">Место / Град</TableHead>
                  <TableHead className="text-[11px] font-black text-slate-600 uppercase">Контакт подаци</TableHead>
                  <TableHead className="text-[11px] font-black text-slate-600 uppercase text-right px-6">Операције</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {persons.map((person) => (
                  <TableRow key={person.id} className="hover:bg-blue-50/50 border-b border-slate-100 transition-colors">
                    <TableCell className="py-4">
                      <div className="font-bold text-slate-900 uppercase text-sm">
                        {person.first_name} {person.last_name}
                      </div>
                      <div className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">
                        {person.middle_name || "Без средњег имена"}
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="font-mono text-xs font-bold bg-slate-100 px-2 py-1 border border-slate-200 text-slate-700">
                        {person.document_number || "———"}
                      </span>
                    </TableCell>
                    <TableCell className="text-xs font-bold text-slate-600">
                      {person.date_of_birth ? new Date(person.date_of_birth).toLocaleDateString("sr-RS") : "Н/А"}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1 text-xs font-bold text-slate-700 uppercase">
                        <Landmark className="h-3 w-3 text-slate-400" />
                        {person.city || "Непознато"}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-[11px] font-medium leading-relaxed">
                        <div className="text-slate-800 font-bold">{person.phone || "Нема телефона"}</div>
                        <div className="text-slate-400 italic font-sans">{person.email || ""}</div>
                      </div>
                    </TableCell>
                    <TableCell className="text-right px-6">
                      <div className="flex justify-end gap-2">
                        <Link href={`/records/registry/${person.id}`}>
                          <Button variant="outline" size="sm" className="rounded-none border-slate-300 h-8 w-8 p-0 hover:bg-slate-900 hover:text-white">
                            <Eye className="h-3.5 w-3.5" />
                          </Button>
                        </Link>
                        <Link href={`/records/registry/${person.id}/edit`}>
                          <Button variant="outline" size="sm" className="rounded-none border-slate-300 h-8 w-8 p-0 hover:bg-blue-600 hover:text-white">
                            <Edit className="h-3.5 w-3.5" />
                          </Button>
                        </Link>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => handleDelete(person.id)}
                          className="rounded-none border-slate-300 h-8 w-8 p-0 hover:bg-red-600 hover:text-white"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
      
      <p className="text-[10px] text-slate-400 font-bold uppercase text-center tracking-widest">
        Строго поверљиво • Приступ дозвољен само овлашћеним лицима • 2026
      </p>
    </div>
  )
}
