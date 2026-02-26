"use client"

import { useState, useEffect } from "react"
import { useRouter, useParams } from "next/navigation"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { BackButton } from "@/components/back-button"
import { useToast } from "@/hooks/use-toast"
import { FileText, User, Calendar, Shield } from "lucide-react"
import { getReportById } from "@/lib/reports-service"
import { getOperations } from "@/lib/operations-service"
import { getUsers } from "@/lib/users-service"
import type { Report, Operation, User as UserType } from "@/types"

export default function ReportDetailsPage() {
  const router = useRouter()
  const params = useParams()
  const { toast } = useToast()
  const [report, setReport] = useState<Report | null>(null)
  const [operations, setOperations] = useState<Operation[]>([])
  const [users, setUsers] = useState<UserType[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [reportsData, operationsData, usersData] = await Promise.all([
          getReportById(params.id as string),
          getOperations(),
          getUsers(),
        ])

        setReport(reportsData)
        setOperations(operationsData)
        setUsers(usersData)
      } catch (error) {
        console.error("Грешка при учитавању података:", error)
        toast({
          title: "Грешка",
          description: "Није могуће учитати податке о извештају",
          variant: "destructive",
        })
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [params.id, toast])

  // Функција за приказ типа извештаја
  const getReportTypeBadge = (type: string) => {
    switch (type) {
      case "daily":
        return <Badge className="bg-blue-500">Дневни извештај</Badge>
      case "weekly":
        return <Badge className="bg-purple-500">Недељни извештај</Badge>
      case "monthly":
        return <Badge className="bg-indigo-500">Месечни извештај</Badge>
      case "field":
        return <Badge className="bg-green-500">Теренски извештај</Badge>
      case "incident":
        return <Badge className="bg-red-500">Извештај о инциденту</Badge>
      case "analysis":
        return <Badge className="bg-amber-500">Аналитички извештај</Badge>
      default:
        return <Badge>{type}</Badge>
    }
  }

  if (loading) {
    return (
      <div className="container mx-auto py-6">
        <BackButton />
        <div className="flex items-center justify-center h-[calc(100vh-200px)]">
          <div className="text-center">
            <FileText className="h-10 w-10 mx-auto mb-2 text-muted-foreground animate-pulse" />
            <p className="text-muted-foreground">Учитавање извештаја...</p>
          </div>
        </div>
      </div>
    )
  }

  if (!report) {
    return (
      <div className="container mx-auto py-6">
        <BackButton />
        <Card>
          <CardHeader>
            <CardTitle>Грешка</CardTitle>
            <CardDescription>Извештај није пронађен</CardDescription>
          </CardHeader>
          <CardContent>
            <p>Није могуће пронаћи извештај са датим идентификатором.</p>
          </CardContent>
          <CardFooter>
            <Button onClick={() => router.push("/reports")}>Назад на листу извештаја</Button>
          </CardFooter>
        </Card>
      </div>
    )
  }

  const author = users.find((user) => user.id === report.author_id)
  const operation = report.operation_id ? operations.find((op) => op.id === report.operation_id) : null

  return (
    <div className="container mx-auto py-6">
      <BackButton />
      <Card>
        <CardHeader>
          <div className="flex justify-between items-start">
            <div>
              <CardTitle className="text-2xl">{report.title}</CardTitle>
              <CardDescription>Извештај #{report.id}</CardDescription>
            </div>
            <div className="flex items-center space-x-2">
              {getReportTypeBadge(report.report_type)}
              <Button variant="outline" onClick={() => window.print()}>
                Штампај извештај
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1">
              <p className="text-sm font-medium text-muted-foreground">Аутор</p>
              <div className="flex items-center">
                <User className="mr-2 h-4 w-4 text-muted-foreground" />
                <p>{author ? author.name : "Непознат"}</p>
              </div>
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium text-muted-foreground">Датум креирања</p>
              <div className="flex items-center">
                <Calendar className="mr-2 h-4 w-4 text-muted-foreground" />
                <p>{report.created_at ? new Date(report.created_at).toLocaleDateString("sr-RS") : "-"}</p>
              </div>
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium text-muted-foreground">Повезана операција</p>
              <div className="flex items-center">
                <Shield className="mr-2 h-4 w-4 text-muted-foreground" />
                <p>{operation ? `${operation.code} - ${operation.name}` : "Није повезано са операцијом"}</p>
              </div>
            </div>
          </div>

          <div className="border-t pt-4">
            <h3 className="font-medium mb-2">Садржај извештаја</h3>
            <div className="prose max-w-none">
              <p className="whitespace-pre-line">{report.content}</p>
            </div>
          </div>

          {report.attachments && report.attachments.length > 0 && (
            <div className="border-t pt-4">
              <h3 className="font-medium mb-2">Прилози</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {report.attachments.map((attachment, index) => (
                  <div key={index} className="border rounded-md p-3 flex items-center">
                    <FileText className="h-5 w-5 mr-2 text-blue-500" />
                    <div>
                      <p className="font-medium text-sm">{attachment.name}</p>
                      <p className="text-xs text-muted-foreground">{attachment.size}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
        <CardFooter className="border-t pt-6 flex justify-between">
          <div className="text-sm text-muted-foreground">
            Креирано: {report.created_at ? new Date(report.created_at).toLocaleDateString("sr-RS") : "-"}
          </div>
          <div className="text-sm text-muted-foreground">
            Последње ажурирање:{" "}
            {report.updated_at ? new Date(report.updated_at).toLocaleDateString("sr-RS") : "Није ажурирано"}
          </div>
        </CardFooter>
      </Card>
    </div>
  )
}
