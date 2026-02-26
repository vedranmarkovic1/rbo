"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, Search, Car, AlertTriangle, Eye, Edit, Trash2, Home, Building2, ArrowLeft } from "lucide-react"
import type { VehicleRecord } from "@/types"

export default function VehiclesPage() {
  const [vehicles, setVehicles] = useState<VehicleRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [wantedFilter, setWantedFilter] = useState("all")

  useEffect(() => {
    fetchVehicles()
  }, [])

  const fetchVehicles = async () => {
    try {
      setError(null)
      const response = await fetch("/api/vehicles")
      if (response.ok) {
        const data = await response.json()
        setVehicles(data)
      } else {
        const data = await response.json().catch(() => null)
        setError(data?.error || "Грешка при учитавању возила")
      }
    } catch (error) {
      console.error("Error fetching vehicles:", error)
      setError("Грешка при учитавању возила")
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (confirm("Да ли сте сигурни да желите да обришете ово возило?")) {
      try {
        const response = await fetch(`/api/vehicles/${id}`, {
          method: "DELETE",
        })
        if (response.ok) {
          setVehicles(vehicles.filter((v) => v.id !== id))
        }
      } catch (error) {
        console.error("Error deleting vehicle:", error)
      }
    }
  }

  const filteredVehicles = vehicles.filter((vehicle) => {
    const matchesSearch =
      vehicle.license_plate.toLowerCase().includes(searchTerm.toLowerCase()) ||
      vehicle.serial_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (vehicle.make_model && vehicle.make_model.toLowerCase().includes(searchTerm.toLowerCase()))

    const matchesStatus = statusFilter === "all" || vehicle.status === statusFilter
    const matchesWanted = wantedFilter === "all" || vehicle.is_wanted.toString() === wantedFilter

    return matchesSearch && matchesStatus && matchesWanted
  })

  const stats = {
    total: vehicles.length,
    active: vehicles.filter((v) => v.status === "active").length,
    inactive: vehicles.filter((v) => v.status === "inactive").length,
    wanted: vehicles.filter((v) => v.is_wanted).length,
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f8f9fa] flex items-center justify-center">
        <div className="flex flex-col items-center gap-2">
           <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#003366] border-t-transparent"></div>
           <p className="text-sm font-black uppercase text-[#003366]">Учитавање возила...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#f8f9fa] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4 text-center px-6">
          <AlertTriangle className="h-10 w-10 text-red-600" />
          <div>
            <p className="text-sm font-black uppercase text-slate-900">Није могуће учитати регистар возила</p>
            <p className="text-xs font-bold text-slate-600 mt-2">{error}</p>
          </div>
          <Button onClick={() => {
            setLoading(true)
            fetchVehicles()
          }} className="bg-[#003366] hover:bg-[#002244] rounded-none uppercase text-[10px] font-black">
            Покушај поново
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#f8f9fa] pb-12">
      {/* DRŽAVNO ZAGLAVLJE */}
      <div className="bg-[#003366] text-white p-6 shadow-md mb-8">
        <div className="container mx-auto flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div className="bg-white p-2 rounded-sm shadow-inner">
              <Building2 className="h-8 w-8 text-[#003366]" />
            </div>
            <div>
              <p className="text-[10px] font-bold tracking-[0.2em] opacity-80 uppercase italic">Сектор за саобраћај</p>
              <h1 className="text-2xl font-black uppercase tracking-tight flex items-center gap-2">
                Регистар возила
              </h1>
            </div>
          </div>
          <div className="flex gap-3">
            <Button variant="ghost" className="text-white hover:bg-white/10 rounded-none border border-white/20 uppercase text-[10px] font-bold" asChild>
              <Link href="/dashboard">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Назад
              </Link>
            </Button>
            <Button className="bg-white text-[#003366] hover:bg-gray-100 rounded-none uppercase text-[10px] font-black" asChild>
              <Link href="/records/vehicles/new">
                <Plus className="mr-2 h-4 w-4" />
                Додај возило
              </Link>
            </Button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4">
        {/* STATS CARDS */}
        <div className="grid gap-4 md:grid-cols-4 mb-8">
          {[
            { label: "Укупно возила", val: stats.total, icon: Car, color: "border-t-[#003366]", text: "text-[#003366]" },
            { label: "Активна", val: stats.active, icon: CheckboxIcon, color: "border-t-emerald-600", text: "text-emerald-600" },
            { label: "Неактивна", val: stats.inactive, icon: Trash2, color: "border-t-gray-500", text: "text-gray-600" },
            { label: "На потерници", val: stats.wanted, icon: AlertTriangle, color: "border-t-red-600", text: "text-red-600" }
          ].map((s, i) => (
            <Card key={i} className={`rounded-none border-gray-300 shadow-sm border-t-4 ${s.color}`}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-[10px] font-black uppercase text-gray-500 tracking-wider">{s.label}</CardTitle>
                <s.icon className={`h-4 w-4 ${s.text} opacity-70`} />
              </CardHeader>
              <CardContent>
                <div className={`text-3xl font-black ${s.text}`}>{s.val}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-6">
          {/* FILTERS */}
          <Card className="rounded-none border-gray-300 shadow-sm">
            <CardHeader className="bg-gray-50/50 border-b border-gray-100">
              <CardTitle className="text-[10px] font-black uppercase text-[#003366]">Претрага и филтери</CardTitle>
            </CardHeader>
            <CardContent className="p-4">
              <div className="flex flex-wrap gap-4">
                <div className="flex-1 min-w-[300px]">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      placeholder="Претражите по регистарској ознаци, редном броју или марки..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 rounded-none border-gray-300 focus-visible:ring-[#003366] font-bold text-xs uppercase"
                    />
                  </div>
                </div>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-[180px] rounded-none border-gray-300 font-bold text-[10px] uppercase">
                    <SelectValue placeholder="Статус" />
                  </SelectTrigger>
                  <SelectContent className="rounded-none font-bold text-[10px] uppercase">
                    <SelectItem value="all">Сви статуси</SelectItem>
                    <SelectItem value="active">Активна</SelectItem>
                    <SelectItem value="inactive">Неактивна</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={wantedFilter} onValueChange={setWantedFilter}>
                  <SelectTrigger className="w-[180px] rounded-none border-gray-300 font-bold text-[10px] uppercase">
                    <SelectValue placeholder="Потерница" />
                  </SelectTrigger>
                  <SelectContent className="rounded-none font-bold text-[10px] uppercase">
                    <SelectItem value="all">Све</SelectItem>
                    <SelectItem value="true">На потерници</SelectItem>
                    <SelectItem value="false">Није на потерници</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* TABLE */}
          <Card className="rounded-none border-gray-300 shadow-sm overflow-hidden">
            <CardHeader className="bg-gray-50/50 border-b border-gray-100 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-[10px] font-black uppercase text-[#003366]">База возила ({filteredVehicles.length})</CardTitle>
                <CardDescription className="text-[9px] uppercase font-bold text-gray-400 mt-1">
                  {filteredVehicles.length === vehicles.length
                    ? "Увид у комплетну евиденцију"
                    : `Резултати претраге: ${filteredVehicles.length} јединица`}
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent className="p-0 font-serif">
              {filteredVehicles.length === 0 ? (
                <div className="text-center py-16 bg-white">
                  <Car className="mx-auto h-12 w-12 text-gray-200" />
                  <h3 className="mt-4 text-[10px] font-black uppercase text-gray-400 tracking-widest">Нема пронађених записа</h3>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader className="bg-gray-100">
                      <TableRow className="hover:bg-transparent border-b border-gray-200">
                        <TableHead className="text-[9px] font-black uppercase text-gray-600 px-6">Редни број</TableHead>
                        <TableHead className="text-[9px] font-black uppercase text-gray-600 px-6">Регистарска ознака</TableHead>
                        <TableHead className="text-[9px] font-black uppercase text-gray-600">Марка и модел</TableHead>
                        <TableHead className="text-[9px] font-black uppercase text-gray-600">Боја</TableHead>
                        <TableHead className="text-[9px] font-black uppercase text-gray-600 text-center">Статус</TableHead>
                        <TableHead className="text-[9px] font-black uppercase text-gray-600">Потерница</TableHead>
                        <TableHead className="text-[9px] font-black uppercase text-gray-600">Датум уноса</TableHead>
                        <TableHead className="text-right text-[9px] font-black uppercase text-gray-600 px-6">Команде</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredVehicles.map((vehicle) => (
                        <TableRow key={vehicle.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                          <TableCell className="font-mono text-xs font-bold text-[#003366] px-6">{vehicle.serial_number}</TableCell>
                          <TableCell className="px-6">
                            <span className="bg-white border-2 border-black px-2 py-0.5 rounded-sm text-xs font-black tracking-wider uppercase">
                              {vehicle.license_plate}
                            </span>
                          </TableCell>
                          <TableCell className="text-xs font-bold uppercase">{vehicle.make_model || "-"}</TableCell>
                          <TableCell className="text-xs font-bold uppercase text-gray-500">{vehicle.color || "-"}</TableCell>
                          <TableCell className="text-center">
                            <Badge className={`rounded-none text-[8px] font-black uppercase px-2 py-0 ${
                              vehicle.status === "active" ? "bg-emerald-600" : "bg-gray-500"
                            }`}>
                              {vehicle.status === "active" ? "Активно" : "Неактивно"}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {vehicle.is_wanted ? (
                              <Badge variant="destructive" className="rounded-none text-[8px] font-black uppercase flex items-center gap-1 w-fit animate-pulse">
                                <AlertTriangle className="h-2 w-2" />
                                На потерници
                              </Badge>
                            ) : (
                              <Badge variant="outline" className="rounded-none text-[8px] font-black uppercase text-gray-400 border-gray-300">
                                Нема мера
                              </Badge>
                            )}
                          </TableCell>
                          <TableCell className="text-xs font-bold text-gray-500 italic">
                            {new Date(vehicle.created_at).toLocaleDateString("sr-RS")}
                          </TableCell>
                          <TableCell className="text-right px-6">
                            <div className="flex items-center justify-end gap-1">
                              <Button variant="outline" size="icon" className="h-7 w-7 rounded-none border-gray-300" asChild>
                                <Link href={`/records/vehicles/${vehicle.id}`}>
                                  <Eye className="h-3 w-3 text-[#003366]" />
                                </Link>
                              </Button>
                              <Button variant="outline" size="icon" className="h-7 w-7 rounded-none border-gray-300" asChild>
                                <Link href={`/records/vehicles/${vehicle.id}/edit`}>
                                  <Edit className="h-3 w-3 text-[#003366]" />
                                </Link>
                              </Button>
                              <Button
                                variant="outline"
                                size="icon"
                                className="h-7 w-7 rounded-none border-red-200 hover:bg-red-50 hover:border-red-400 group"
                                onClick={() => handleDelete(vehicle.id)}
                              >
                                <Trash2 className="h-3 w-3 text-red-500 group-hover:text-red-600" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

function CheckboxIcon(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  )
}
