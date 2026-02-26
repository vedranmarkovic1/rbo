"use client"

import { useState, useEffect } from "react"
import { useRouter, useParams } from "next/navigation"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { BackButton } from "@/components/back-button"
import { useToast } from "@/hooks/use-toast"
import { FileText, User, Calendar, Shield, MapPin } from "lucide-react"
import { getReportById } from "@/lib/reports-service"
import { getOperations } from "@/lib/operations-service"
import { getUsers } from "@/lib/users-service"
import type { Report, Operation, User as UserType } from "@/types"

export default function FieldReportDetailsPage() {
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
        const [reportData, operationsData, usersData] = await Promise.all([
          getReportById(params.id as string),
          getOperations(),
          getUsers(),
        ])

        // Проверавамо да ли је извештај теренски
        if (reportData && reportData.report_type === "field") {
          setReport(reportData)
        } else {
          setReport(null)
        }

        setOperations(operationsData)
        setUsers(usersData)
      } catch (error) {
        console.error("Грешка при учитавању података:", error)
        toast({
          title: "Грешка",
          description: "Није могуће учитати податке о теренском извештају",
          variant: "destructive",
        })
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [params.id, toast])

  if (loading) {
    return (
      <div className="container mx-auto py-6">
        <BackButton />
        <div className="flex items-center justify-center h-[calc(100vh-200px)]">
          <div className="text-center">
            <FileText className="h-10 w-10 mx-auto mb-2 text-muted-foreground animate-pulse" />
            <p className="text-muted-foreground">Учитавање теренског извештаја...</p>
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
            <CardDescription>Теренски извештај није пронађен</CardDescription>
          </CardHeader>
          <CardContent>
            <p>Није могуће пронаћи теренски извештај са датим идентификатором.</p>
          </CardContent>
          <CardFooter>
            <Button onClick={() => router.push("/field/reports")}>Назад на теренске извештаје</Button>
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
              <CardDescription>Теренски извештај #{report.id}</CardDescription>
            </div>
            <div className="flex items-center space-x-2">
              <Badge className="bg-green-500">Теренски извештај</Badge>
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
            <h3 className="font-medium mb-2">Садржај теренског извештаја</h3>
            <div className="prose max-w-none">
              <p className="whitespace-pre-line">{report.content}</p>
            </div>
          </div>

          <div className="border-t pt-4">
            <h3 className="font-medium mb-2">Локација</h3>
            <div className="h-[300px] bg-gray-100 rounded-md flex items-center justify-center">
              <MapPin className="h-8 w-8 text-muted-foreground" />
              <span className="ml-2 text-muted-foreground">Мапа локације</span>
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
