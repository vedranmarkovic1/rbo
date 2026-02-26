"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Search, Eye, Shield, Calendar, CheckCircle, ArrowLeft, MapPin, User, Clock } from "lucide-react"
import type { Operation } from "@/types"
import { getOperations } from "@/lib/operations-service"
import { getUsers } from "@/lib/users-service"
import type { User as UserType } from "@/types"

export default function OperationsByStatusPage() {
  const params = useParams()
  const router = useRouter()
  const [searchTerm, setSearchTerm] = useState("")
  const [operations, setOperations] = useState<Operation[]>([])
  const [users, setUsers] = useState<UserType[]>([])
  const [loading, setLoading] = useState(true)

  const status = params.status as string

  // Валидација статуса
  const validStatuses = ["active", "planned", "completed"]

  useEffect(() => {
    if (!validStatuses.includes(status)) {
      router.push("/operations")
      return
    }
    const fetchData = async () => {
      try {
        setLoading(true)
        const [operationsData, usersData] = await Promise.all([getOperations(), getUsers()])
        setOperations(operationsData)
        setUsers(usersData)
      } catch (error) {
        console.error("Грешка при учитавању података:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [router, status])

  // Филтрирање операција по статусу и претрази
  const filteredOperations = operations.filter(
    (op) =>
      op.status === status &&
      (op.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        op.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        op.location.toLowerCase().includes(searchTerm.toLowerCase())),
  )

  // Приказ беџа за приоритет
  const renderPriorityBadge = (priority: string) => {
    switch (priority) {
      case "high":
        return <Badge className="bg-red-600 hover:bg-red-700 text-white border-red-700">Висок приоритет</Badge>
      case "medium":
        return <Badge className="bg-amber-600 hover:bg-amber-700 text-white border-amber-700">Средњи приоритет</Badge>
      case "low":
        return <Badge className="bg-green-600 hover:bg-green-700 text-white border-green-700">Низак приоритет</Badge>
      default:
        return null
    }
  }

  // Приказ беџа за статус
  const renderStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return <Badge className="bg-red-600 hover:bg-red-700 text-white border-red-700 animate-pulse">Активна</Badge>
      case "planned":
        return <Badge className="bg-blue-600 hover:bg-blue-700 text-white border-blue-700">Планирана</Badge>
      case "completed":
        return <Badge className="bg-green-600 hover:bg-green-700 text-white border-green-700">Завршена</Badge>
      default:
        return null
    }
  }

  // Преглед детаља операције
  const handleViewOperation = (id: string) => {
    router.push(`/operations/${id}`)
  }

  // Наслов и икона на основу статуса
  const getStatusInfo = () => {
    switch (status) {
      case "active":
        return {
          title: "Активне операције",
          description: "Преглед тренутно активних безбедносних операција",
          icon: Shield,
          color: "red",
          bgGradient: "from-red-600 to-red-700",
        }
      case "planned":
        return {
          title: "Планиране операције",
          description: "Преглед планираних ��езбедносних операција",
          icon: Calendar,
          color: "blue",
          bgGradient: "from-blue-600 to-blue-700",
        }
      case "completed":
        return {
          title: "Завршене операције",
          description: "Преглед завршених безбедносних операција",
          icon: CheckCircle,
          color: "green",
          bgGradient: "from-green-600 to-green-700",
        }
      default:
        return {
          title: "Операције",
          description: "Преглед операција",
          icon: Shield,
          color: "gray",
          bgGradient: "from-gray-600 to-gray-700",
        }
    }
  }

  const statusInfo = getStatusInfo()
  const StatusIcon = statusInfo.icon

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-red-50">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-center h-[calc(100vh-200px)]">
            <div className="text-center">
              <Shield className="h-10 w-10 mx-auto mb-2 text-muted-foreground animate-pulse" />
              <p className="text-muted-foreground">Учитавање операција...</p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-red-50">
      <div className="container mx-auto px-4 py-8 space-y-8">
        {/* Заглавље са грбом */}
        <div className={`bg-gradient-to-r ${statusInfo.bgGradient} text-white rounded-lg shadow-2xl p-6`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-lg">
                <img src="/images/design-mode/RBO%20GRB%281%29%281%29.svg" alt="РБО Грб" className="w-12 h-12" />
              </div>
              <div>
                <h1 className="text-3xl font-bold tracking-tight flex items-center">
                  <StatusIcon className="mr-2 h-6 w-6" />
                  {statusInfo.title}
                </h1>
                <p className={`text-${statusInfo.color}-100 text-lg`}>
                  Ресор за безбедносне операције • Министарство одбране
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                onClick={() => router.push("/operations")}
                className="text-white border-white hover:bg-white hover:text-gray-900"
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Назад
              </Button>
            </div>
          </div>
        </div>

        {/* Статистике */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className={`bg-gradient-to-br ${statusInfo.bgGradient} text-white border-0 shadow-xl`}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-${statusInfo.color}-100 text-sm font-medium`}>Укупно операција</p>
                  <p className="text-3xl font-bold">{filteredOperations.length}</p>
                </div>
                <StatusIcon className={`h-8 w-8 text-${statusInfo.color}-200`} />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-amber-600 to-amber-700 text-white border-0 shadow-xl">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-amber-100 text-sm font-medium">Висок приоритет</p>
                  <p className="text-3xl font-bold">
                    {filteredOperations.filter((op) => op.priority === "high").length}
                  </p>
                </div>
                <Shield className="h-8 w-8 text-amber-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-gray-600 to-gray-700 text-white border-0 shadow-xl">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-100 text-sm font-medium">Средњи приоритет</p>
                  <p className="text-3xl font-bold">
                    {filteredOperations.filter((op) => op.priority === "medium").length}
                  </p>
                </div>
                <Clock className="h-8 w-8 text-gray-200" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Претрага */}
        <div className="flex w-full max-w-md items-center space-x-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="Претражи операције..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 border-gray-300 focus:border-red-500 focus:ring-red-500"
            />
          </div>
        </div>

        {/* Табела операција */}
        <Card className="shadow-xl border-0 bg-white">
          <CardHeader className={`bg-gradient-to-r ${statusInfo.bgGradient} text-white rounded-t-lg`}>
            <CardTitle className="flex items-center">
              <StatusIcon className="mr-2 h-5 w-5" />
              {statusInfo.title}
            </CardTitle>
            <CardDescription className={`text-${statusInfo.color}-100`}>{statusInfo.description}</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-gray-50">
                    <TableHead className="font-semibold text-gray-700">Шифра</TableHead>
                    <TableHead className="font-semibold text-gray-700">Назив</TableHead>
                    <TableHead className="font-semibold text-gray-700">Опис</TableHead>
                    <TableHead className="font-semibold text-gray-700">Локација</TableHead>
                    <TableHead className="font-semibold text-gray-700">Приоритет</TableHead>
                    <TableHead className="font-semibold text-gray-700">Статус</TableHead>
                    <TableHead className="font-semibold text-gray-700">Датум почетка</TableHead>
                    {status === "completed" && (
                      <TableHead className="font-semibold text-gray-700">Датум завршетка</TableHead>
                    )}
                    <TableHead className="font-semibold text-gray-700">Вођа операције</TableHead>
                    <TableHead className="text-right font-semibold text-gray-700">Акције</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredOperations.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={status === "completed" ? 10 : 9} className="text-center py-8 text-gray-500">
                        <StatusIcon className="mx-auto h-12 w-12 text-gray-300 mb-4" />
                        <p className="text-lg font-medium">Нема операција</p>
                        <p className="text-sm">Тренутно нема операција са статусом "{status}"</p>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredOperations.map((op) => (
                      <TableRow key={op.id} className={`hover:bg-${statusInfo.color}-50 transition-colors`}>
                        <TableCell className={`font-mono font-medium text-${statusInfo.color}-700`}>
                          {op.code}
                        </TableCell>
                        <TableCell className="font-medium">{op.name}</TableCell>
                        <TableCell className="max-w-xs truncate text-gray-600">{op.description}</TableCell>
                        <TableCell>
                          <div className="flex items-center">
                            <MapPin className="h-4 w-4 text-gray-400 mr-1" />
                            {op.location}
                          </div>
                        </TableCell>
                        <TableCell>{renderPriorityBadge(op.priority)}</TableCell>
                        <TableCell>{renderStatusBadge(op.status)}</TableCell>
                        <TableCell>
                          <div className="flex items-center">
                            <Clock className="h-4 w-4 text-gray-400 mr-1" />
                            {new Date(op.start_date).toLocaleDateString("sr-RS")}
                          </div>
                        </TableCell>
                        {status === "completed" && (
                          <TableCell>
                            <div className="flex items-center">
                              <Clock className="h-4 w-4 text-gray-400 mr-1" />
                              {op.end_date ? new Date(op.end_date).toLocaleDateString("sr-RS") : "-"}
                            </div>
                          </TableCell>
                        )}
                        <TableCell>
                          <div className="flex items-center">
                            <User className="h-4 w-4 text-gray-400 mr-1" />
                            {users.find((u) => u.id === op.lead_by)?.name || "-"}
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleViewOperation(op.id)}
                            className={`hover:bg-${statusInfo.color}-100 hover:text-${statusInfo.color}-700`}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
