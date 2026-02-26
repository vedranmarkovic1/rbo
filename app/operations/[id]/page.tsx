"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ArrowLeft, Shield, MapPin, FileText, Users, Calendar, Clock, AlertTriangle } from "lucide-react"
import { getOperationById } from "@/lib/operations-service"
import { getReports } from "@/lib/reports-service"
import { getLocations } from "@/lib/locations-service"
import { getUsers } from "@/lib/users-service"
import type { Operation, Report, Location, User } from "@/types"
import { useToast } from "@/hooks/use-toast"

export default function OperationDetailsPage() {
  const params = useParams()
  const router = useRouter()
  const { toast } = useToast()
  const [operation, setOperation] = useState<Operation | null>(null)
  const [reports, setReports] = useState<Report[]>([])
  const [locations, setLocations] = useState<Location[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        const operationId = params.id as string

        // Валидација UUID формата
        const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
        if (!uuidRegex.test(operationId)) {
          toast({
            title: "Грешка",
            description: "Неважећи ID операције",
            variant: "destructive",
          })
          router.push("/operations")
          return
        }

        // Учитавање података о операцији
        const operationData = await getOperationById(operationId)
        if (!operationData) {
          toast({
            title: "Грешка",
            description: "Операција није пронађена",
            variant: "destructive",
          })
          router.push("/operations")
          return
        }
        setOperation(operationData)

        // Учитавање повезаних података
        const [reportsData, locationsData, usersData] = await Promise.all([getReports(), getLocations(), getUsers()])

        // Филтрирање података који су повезани са операцијом
        setReports(reportsData.filter((report) => report.operation_id === operationId))
        setLocations(locationsData.filter((location) => location.related_to === operationData.code))
        setUsers(usersData)
      } catch (error) {
        console.error("Грешка при учитавању података:", error)
        toast({
          title: "Грешка",
          description: "Дошло је до грешке при учитавању података",
          variant: "destructive",
        })
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [params.id, router, toast])

  // Приказ беџа за приоритет
  const renderPriorityBadge = (priority: string) => {
    switch (priority) {
      case "high":
        return <Badge variant="destructive">Висок</Badge>
      case "medium":
        return <Badge variant="default">Средњи</Badge>
      case "low":
        return <Badge variant="outline">Низак</Badge>
      default:
        return null
    }
  }

  // Приказ беџа за статус
  const renderStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return <Badge className="bg-green-500">Активна</Badge>
      case "planned":
        return <Badge className="bg-blue-500">Планирана</Badge>
      case "completed":
        return <Badge className="bg-gray-500">Завршена</Badge>
      default:
        return null
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-200px)]">
        <div className="text-center">
          <Shield className="h-10 w-10 mx-auto mb-2 text-muted-foreground animate-pulse" />
          <p className="text-muted-foreground">Учитавање података о операцији...</p>
        </div>
      </div>
    )
  }

  if (!operation) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-200px)]">
        <div className="text-center">
          <AlertTriangle className="h-10 w-10 mx-auto mb-2 text-red-500" />
          <p className="text-muted-foreground">Операција није пронађена</p>
          <Button variant="outline" className="mt-4" onClick={() => router.push("/operations")}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Назад на листу операција
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Button variant="outline" onClick={() => router.push("/operations")}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Назад
        </Button>
        <div className="flex items-center space-x-2">
          {renderStatusBadge(operation.status)}
          {renderPriorityBadge(operation.priority)}
        </div>
      </div>

      <div>
        <h1 className="text-3xl font-bold tracking-tight flex items-center">
          <Shield className="mr-2 h-6 w-6" />
          {operation.name}
          <span className="ml-2 text-lg font-normal text-muted-foreground">({operation.code})</span>
        </h1>
        <p className="text-muted-foreground">{operation.description}</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Локација</CardTitle>
            <MapPin className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{operation.location}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Вођа операције</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{users.find((u) => u.id === operation.lead_by)?.name || "-"}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Датум почетка</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{new Date(operation.start_date).toLocaleDateString("sr-RS")}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {operation.status === "completed" ? "Датум завршетка" : "Трајање"}
            </CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {operation.end_date ? new Date(operation.end_date).toLocaleDateString("sr-RS") : "У току"}
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="reports">
        <TabsList>
          <TabsTrigger value="reports" className="flex items-center">
            <FileText className="mr-2 h-4 w-4" />
            Извештаји ({reports.length})
          </TabsTrigger>
          <TabsTrigger value="locations" className="flex items-center">
            <MapPin className="mr-2 h-4 w-4" />
            Локације ({locations.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="reports" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Извештаји операције</CardTitle>
              <CardDescription>Преглед свих извештаја повезаних са операцијом</CardDescription>
            </CardHeader>
            <CardContent>
              {reports.length === 0 ? (
                <div className="text-center py-4 text-muted-foreground">Нема извештаја за ову операцију</div>
              ) : (
                <div className="space-y-4">
                  {reports.map((report) => (
                    <div key={report.id} className="flex items-start space-x-4 rounded-md border p-4">
                      <FileText className="mt-1 h-5 w-5 text-blue-500" />
                      <div>
                        <p className="font-medium">{report.title}</p>
                        <p className="text-sm text-muted-foreground">{report.content}</p>
                        <div className="flex space-x-4 mt-2 text-xs text-muted-foreground">
                          <p>Тип: {report.report_type}</p>
                          <p>Аутор: {users.find((u) => u.id === report.author_id)?.name || "-"}</p>
                          <p>Датум: {new Date(report.created_at!).toLocaleDateString("sr-RS")}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="locations" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Локације операције</CardTitle>
              <CardDescription>Преглед свих локација повезаних са операцијом</CardDescription>
            </CardHeader>
            <CardContent>
              {locations.length === 0 ? (
                <div className="text-center py-4 text-muted-foreground">Нема локација за ову операцију</div>
              ) : (
                <div className="space-y-4">
                  {locations.map((location) => (
                    <div key={location.id} className="flex items-start space-x-4 rounded-md border p-4">
                      <MapPin className="mt-1 h-5 w-5 text-red-500" />
                      <div>
                        <p className="font-medium">{location.name}</p>
                        <p className="text-sm text-muted-foreground">{location.description}</p>
                        <div className="flex space-x-4 mt-2 text-xs text-muted-foreground">
                          <p>Ширина: {location.latitude}</p>
                          <p>Дужина: {location.longitude}</p>
                          <p>Тип: {location.location_type}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
