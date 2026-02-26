"use client"

import { useState, useEffect } from "react"
import { useRouter, useParams } from "next/navigation"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { BackButton } from "@/components/back-button"
import { useToast } from "@/hooks/use-toast"
import { Users, User, MapPin, Clock, Shield, Calendar } from "lucide-react"
import { getUsers } from "@/lib/users-service"
import { getOperations } from "@/lib/operations-service"
import type { User as UserType, Operation } from "@/types"

// Тип за тим
type Team = {
  id: string
  name: string
  code: string
  description: string
  status: "active" | "standby" | "deployed"
  leader_id: string
  members: string[]
  operation_id?: string
  location: string
  last_update: string
  created_at?: string
}

export default function TeamDetailsPage() {
  const router = useRouter()
  const params = useParams()
  const { toast } = useToast()
  const [team, setTeam] = useState<Team | null>(null)
  const [users, setUsers] = useState<UserType[]>([])
  const [operations, setOperations] = useState<Operation[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [usersData, operationsData] = await Promise.all([getUsers(), getOperations()])
        setUsers(usersData)
        setOperations(operationsData)

        // Овде би требало да се повеже са базом података
        // За сада ћемо користити пример податке
        const exampleTeam: Team = {
          id: params.id as string,
          name: "Тим Алфа",
          code: "TEAM-001",
          description: "Специјализовани тим за надзор и праћење",
          status: "active",
          leader_id: usersData[0]?.id || "",
          members: [usersData[0]?.id || "", usersData[1]?.id || "", usersData[2]?.id || ""],
          operation_id: operationsData[0]?.id,
          location: "Београд, Центар",
          last_update: new Date().toISOString(),
          created_at: "2025-01-15T10:00:00Z",
        }

        setTeam(exampleTeam)
      } catch (error) {
        console.error("Грешка при учитавању података:", error)
        toast({
          title: "Грешка",
          description: "Није могуће учитати податке о тиму",
          variant: "destructive",
        })
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [params.id, toast])

  // Приказ беџа за статус
  const renderStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return <Badge className="bg-green-500">Активан</Badge>
      case "deployed":
        return <Badge className="bg-blue-500">Распоређен</Badge>
      case "standby":
        return <Badge variant="outline">Приправан</Badge>
      default:
        return null
    }
  }

  if (loading) {
    return (
      <div className="container mx-auto py-6">
        <BackButton />
        <div className="flex items-center justify-center h-[calc(100vh-200px)]">
          <div className="text-center">
            <Users className="h-10 w-10 mx-auto mb-2 text-muted-foreground animate-pulse" />
            <p className="text-muted-foreground">Учитавање података о тиму...</p>
          </div>
        </div>
      </div>
    )
  }

  if (!team) {
    return (
      <div className="container mx-auto py-6">
        <BackButton />
        <Card>
          <CardHeader>
            <CardTitle>Грешка</CardTitle>
            <CardDescription>Тим није пронађен</CardDescription>
          </CardHeader>
          <CardContent>
            <p>Није могуће пронаћи тим са датим идентификатором.</p>
          </CardContent>
          <CardFooter>
            <Button onClick={() => router.push("/field/tracking")}>Назад на праћење тимова</Button>
          </CardFooter>
        </Card>
      </div>
    )
  }

  const teamLeader = users.find((user) => user.id === team.leader_id)
  const teamMembers = users.filter((user) => team.members.includes(user.id))
  const operation = team.operation_id ? operations.find((op) => op.id === team.operation_id) : null

  return (
    <div className="container mx-auto py-6">
      <BackButton />
      <div className="grid gap-6 md:grid-cols-3">
        <div className="md:col-span-1">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle>{team.name}</CardTitle>
                  <CardDescription>{team.code}</CardDescription>
                </div>
                {renderStatusBadge(team.status)}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium">Вођа тима:</span>
                  <span className="text-sm">{teamLeader?.name || "-"}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Shield className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium">Операција:</span>
                  <span className="text-sm">
                    {operation ? `${operation.code} - ${operation.name}` : "Није додељено"}
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium">Локација:</span>
                  <span className="text-sm">{team.location}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium">Последње ажурирање:</span>
                  <span className="text-sm">
                    {new Date(team.last_update).toLocaleDateString("sr-Cyrl-RS", {
                      day: "2-digit",
                      month: "2-digit",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium">Датум формирања:</span>
                  <span className="text-sm">
                    {team.created_at ? new Date(team.created_at).toLocaleDateString("sr-RS") : "-"}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Локација тима</CardTitle>
              <CardDescription>Тренутна позиција на мапи</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[200px] bg-gray-100 rounded-md flex items-center justify-center">
                <MapPin className="h-8 w-8 text-muted-foreground" />
                <span className="ml-2 text-muted-foreground">Мапа локације</span>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="md:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Чланови тима</CardTitle>
              <CardDescription>Укупно чланова: {teamMembers.length}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {teamMembers.map((member) => (
                  <div key={member.id} className="flex items-start space-x-4 border rounded-md p-4">
                    <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center">
                      <User className="h-6 w-6 text-gray-500" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <h3 className="font-medium">{member.name}</h3>
                        {member.id === team.leader_id && (
                          <Badge variant="outline" className="border-amber-500 text-amber-500">
                            Вођа тима
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">{member.rank}</p>
                      <div className="flex items-center mt-2 text-sm text-muted-foreground">
                        <Shield className="h-4 w-4 mr-1" />
                        <span>
                          {member.id === team.leader_id ? "Одговоран за координацију тима" : "Члан оперативног тима"}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Опис и задаци</CardTitle>
              <CardDescription>Детаљи о тиму и тренутним задацима</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="font-medium mb-2">Опис тима</h3>
                <p>{team.description}</p>
              </div>

              <div className="border-t pt-4">
                <h3 className="font-medium mb-2">Тренутни задаци</h3>
                <div className="space-y-2">
                  <div className="flex items-start space-x-2">
                    <div className="h-5 w-5 rounded-full bg-green-100 flex items-center justify-center mt-0.5">
                      <span className="text-xs text-green-700">1</span>
                    </div>
                    <div>
                      <p className="font-medium">Надзор локације од интереса</p>
                      <p className="text-sm text-muted-foreground">
                        Континуирани надзор и прикупљање информација са терена
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-2">
                    <div className="h-5 w-5 rounded-full bg-blue-100 flex items-center justify-center mt-0.5">
                      <span className="text-xs text-blue-700">2</span>
                    </div>
                    <div>
                      <p className="font-medium">Координација са другим тимовима</p>
                      <p className="text-sm text-muted-foreground">
                        Размена информација и координација активности са тимом Бета
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-2">
                    <div className="h-5 w-5 rounded-full bg-amber-100 flex items-center justify-center mt-0.5">
                      <span className="text-xs text-amber-700">3</span>
                    </div>
                    <div>
                      <p className="font-medium">Извештавање</p>
                      <p className="text-sm text-muted-foreground">Редовно извештавање о активностима и запажањима</p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
            <CardFooter className="border-t pt-4">
              <Button className="w-full">Ажурирај статус тима</Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  )
}
