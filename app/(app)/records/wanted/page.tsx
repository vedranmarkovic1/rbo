"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Search, Plus, Eye, Edit, Printer, Trash2, AlertTriangle, ArrowLeft, Users, ShieldAlert, Building2 } from "lucide-react"
import { getWantedPersons, deleteWantedPerson } from "@/lib/wanted-service"
import type { WantedPerson } from "@/lib/wanted-service"
import { useRouter } from "next/navigation"
import { useToast } from "@/hooks/use-toast"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

export default function WantedPersonsPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [persons, setPersons] = useState<WantedPerson[]>([])
  const [filteredPersons, setFilteredPersons] = useState<WantedPerson[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [deletingId, setDeletingId] = useState<string | null>(null)

  useEffect(() => {
    const fetchPersons = async () => {
      try {
        setLoading(true)
        const data = await getWantedPersons()
        setPersons(data)
        setFilteredPersons(data)
      } catch (error) {
        console.error("Грешка при учитавању тражених особа:", error)
        toast({
          title: "Грешка",
          description: "Дошло је до грешке при учитавању тражених особа",
          variant: "destructive",
        })
      } finally {
        setLoading(false)
      }
    }

    fetchPersons()
  }, [toast])

  useEffect(() => {
    const filtered = persons.filter(
      (person) =>
        person.first_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        person.last_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        person.wanted_for.toLowerCase().includes(searchTerm.toLowerCase()) ||
        person.last_known_location.toLowerCase().includes(searchTerm.toLowerCase()),
    )
    setFilteredPersons(filtered)
  }, [searchTerm, persons])

  const handleDelete = async (id: string) => {
    try {
      setDeletingId(id)
      const response = await fetch("/api/auth/session")
      const sessionData = await response.json()
      const username = sessionData.user?.username || "unknown"
      const success = await deleteWantedPerson(id, username)

      if (success) {
        setPersons(persons.filter((p) => p.id !== id))
        toast({ title: "Успешно", description: "Тражена особа је успешно обрисана" })
      } else {
        toast({ title: "Грешка", description: "Дошло је до грешке при брисању", variant: "destructive" })
      }
    } catch (error) {
      toast({ title: "Грешка", description: "Дошло је до грешке при брисању", variant: "destructive" })
    } finally {
      setDeletingId(null)
    }
  }

  const getDangerLevelColor = (level: string) => {
    switch (level) {
      case "low": return "bg-emerald-100 text-emerald-800 border-emerald-200 rounded-none uppercase text-[10px] font-bold"
      case "medium": return "bg-amber-100 text-amber-800 border-amber-200 rounded-none uppercase text-[10px] font-bold"
      case "high": return "bg-orange-100 text-orange-800 border-orange-200 rounded-none uppercase text-[10px] font-bold"
      case "extreme": return "bg-red-600 text-white border-red-700 rounded-none uppercase text-[10px] font-black animate-pulse"
      default: return "bg-gray-100 text-gray-800 border-gray-200 rounded-none uppercase text-[10px] font-bold"
    }
  }

  const getDangerLevelText = (level: string) => {
    switch (level) {
      case "low": return "Низак ризик"
      case "medium": return "Средњи ризик"
      case "high": return "Висок ризик"
      case "extreme": return "Екстремни ризик"
      default: return "Непознато"
    }
  }

  return (
    <div className="min-h-screen bg-[#f8f9fa] print:bg-white">
      {/* GOVERNMENT HEADER */}
      <div className="bg-[#003366] text-white p-6 shadow-md print:hidden">
        <div className="container mx-auto flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div className="bg-white p-2 rounded-sm">
              <Building2 className="h-8 w-8 text-[#003366]" />
            </div>
            <div>
              <p className="text-[10px] font-bold tracking-widest opacity-80 uppercase">МИНИСТАРСТВО ОДБРАНЕ</p>
              <h1 className="text-2xl font-black uppercase tracking-tight italic">Централна база потерница</h1>
            </div>
          </div>
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => router.push("/dashboard")}
              className="bg-transparent border-white text-white hover:bg-white/10 rounded-none uppercase font-bold text-xs"
            >
              <ArrowLeft className="mr-2 h-4 w-4" /> Назад
            </Button>
            <Button
              onClick={() => router.push("/records/wanted/new")}
              className="bg-red-600 hover:bg-red-700 text-white rounded-none uppercase font-black text-xs h-10 px-6 shadow-lg border-b-4 border-red-800 active:border-b-0 active:translate-y-1 transition-all"
            >
              <Plus className="mr-2 h-4 w-4" /> Нова потерница
            </Button>
          </div>
        </div>
      </div>

      <div className="container mx-auto p-6 space-y-6 -mt-4">
        {/* SEARCH AND STATS BAR */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 print:hidden">
          <Card className="md:col-span-3 rounded-none border-gray-300 shadow-sm overflow-hidden">
            <div className="flex items-center bg-white px-4 h-full">
              <Search className="h-5 w-5 text-gray-400 mr-3" />
              <Input
                placeholder="Претрага по имену, презимену, локацији или делу..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="border-none focus-visible:ring-0 text-sm bg-transparent h-14 w-full rounded-none"
              />
            </div>
          </Card>

          <Card className="rounded-none border-none bg-[#003366] text-white shadow-md relative overflow-hidden group">
            <div className="absolute right-[-10px] bottom-[-10px] opacity-10 group-hover:scale-110 transition-transform">
              <ShieldAlert className="h-24 w-24" />
            </div>
            <CardContent className="p-4 flex flex-col justify-center h-full">
              <p className="text-[10px] font-black uppercase opacity-70 tracking-wider">Активних предмета</p>
              <div className="flex items-end gap-2">
                <span className="text-4xl font-black leading-none">{filteredPersons.length}</span>
                <Users className="h-5 w-5 mb-1 opacity-50" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* MAIN TABLE CARD */}
        <Card className="rounded-none border-gray-300 shadow-sm bg-white overflow-hidden">
          <div className="bg-[#f1f3f5] border-b border-gray-200 px-4 py-3 flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-red-600" />
            <h2 className="text-xs font-black uppercase text-gray-700 tracking-widest">Листа лица под потрагом - Службена евиденција</h2>
          </div>
          
          <CardContent className="p-0">
            {loading ? (
              <div className="flex flex-col items-center justify-center h-64 bg-gray-50/50">
                <div className="animate-spin rounded-full h-10 w-10 border-b-4 border-[#003366] mb-4"></div>
                <p className="text-[10px] font-black uppercase text-gray-400">Синхронизација података...</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader className="bg-gray-50">
                    <TableRow className="border-gray-200 hover:bg-transparent">
                      <TableHead className="text-[10px] font-black uppercase text-gray-600 py-4">Идентификација</TableHead>
                      <TableHead className="text-[10px] font-black uppercase text-gray-600">Датум Рођења</TableHead>
                      <TableHead className="text-[10px] font-black uppercase text-gray-600">Основа Потраге</TableHead>
                      <TableHead className="text-[10px] font-black uppercase text-gray-600 text-center">Ризик</TableHead>
                      <TableHead className="text-[10px] font-black uppercase text-gray-600 text-center">Статус</TableHead>
                      <TableHead className="text-[10px] font-black uppercase text-gray-600 text-right pr-6">Контроле</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredPersons.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} className="h-40 text-center">
                          <AlertTriangle className="h-8 w-8 text-gray-300 mx-auto mb-2" />
                          <p className="text-xs font-bold text-gray-400 uppercase">Нема пронађених записа у бази</p>
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredPersons.map((person) => (
                        <TableRow key={person.id} className="border-gray-100 hover:bg-blue-50/30 transition-colors group">
                          <TableCell className="py-4">
                            <div className="font-black text-sm text-[#003366] uppercase leading-none mb-1">
                              {person.first_name} {person.last_name}
                            </div>
                            <div className="text-[10px] font-bold text-gray-500 uppercase tracking-tighter italic">{person.nationality}</div>
                          </TableCell>
                          <TableCell className="text-xs font-mono font-bold text-gray-600">
                            {new Date(person.date_of_birth).toLocaleDateString("sr-RS")}
                          </TableCell>
                          <TableCell>
                            <div className="max-w-[200px] text-xs font-medium text-gray-700 line-clamp-2 uppercase leading-tight" title={person.wanted_for}>
                              {person.wanted_for}
                            </div>
                          </TableCell>
                          <TableCell className="text-center">
                            <Badge className={getDangerLevelColor(person.danger_level)}>
                              {getDangerLevelText(person.danger_level)}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-center">
                            <Badge 
                              className={`rounded-none border px-2 py-0.5 text-[9px] font-black uppercase tracking-widest ${
                                person.status === "active" 
                                  ? "bg-red-50 text-red-700 border-red-200" 
                                  : person.status === "captured" 
                                    ? "bg-green-50 text-green-700 border-green-200"
                                    : "bg-gray-100 text-gray-600 border-gray-300"
                              }`}
                            >
                              {person.status === "active" ? "У бекству" : person.status === "captured" ? "Приведен" : "Архива"}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right pr-4">
                            <div className="flex items-center justify-end gap-1">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => router.push(`/records/wanted/${person.id}`)}
                                className="h-8 w-8 rounded-none hover:bg-[#003366] hover:text-white transition-colors"
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => router.push(`/records/wanted/${person.id}/edit`)}
                                className="h-8 w-8 rounded-none hover:bg-[#003366] hover:text-white"
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => router.push(`/records/wanted/${person.id}/print`)}
                                className="h-8 w-8 rounded-none hover:bg-gray-800 hover:text-white"
                              >
                                <Printer className="h-4 w-4" />
                              </Button>
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8 rounded-none hover:bg-red-600 hover:text-white"
                                    disabled={deletingId === person.id}
                                  >
                                    {deletingId === person.id ? (
                                      <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-current"></div>
                                    ) : (
                                      <Trash2 className="h-4 w-4" />
                                    )}
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent className="rounded-none border-gray-400 bg-white">
                                  <AlertDialogHeader>
                                    <AlertDialogTitle className="uppercase font-black text-red-600 italic">Налог за брисање из baze</AlertDialogTitle>
                                    <AlertDialogDescription className="text-gray-600 font-medium">
                                      Потврђујете трајно уклањање досијеа: <span className="font-black text-black uppercase">{person.first_name} {person.last_name}</span>?
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel className="rounded-none font-bold uppercase text-xs">Откажи</AlertDialogCancel>
                                    <AlertDialogAction
                                      onClick={() => handleDelete(person.id)}
                                      className="rounded-none bg-red-600 hover:bg-red-700 font-black uppercase text-xs"
                                    >
                                      Избриши из система
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
