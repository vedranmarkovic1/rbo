"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Search, Plus, Users, MapPin, Clock, Shield, Activity, AlertTriangle, CheckCircle } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import { getUsers } from "@/lib/users-service"
import { getOperations } from "@/lib/operations-service"
import type { User, Operation } from "@/types"

// Тип за тимове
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
}

export default function TeamTrackingPage() {
  const [teams, setTeams] = useState<Team[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [operations, setOperations] = useState<Operation[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [isAddTeamOpen, setIsAddTeamOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [newTeam, setNewTeam] = useState<Omit<Team, "id" | "last_update">>({
    name: "",
    code: "",
    description: "",
    status: "standby",
    leader_id: "",
    members: [],
    operation_id: "",
    location: "",
  })
  const { toast } = useToast()

  // Учитавање података
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [usersData, operationsData] = await Promise.all([getUsers(), getOperations()])
        setUsers(usersData)
        setOperations(operationsData)

        // Пример података за тимове
        const exampleTeams: Team[] = [
          {
            id: "1",
            name: "Тим Алфа",
            code: "TEAM-001",
            description: "Специјализовани тим за надзор и праћење",
            status: "active",
            leader_id: usersData[0]?.id || "",
            members: [usersData[0]?.id || "", usersData[1]?.id || "", usersData[2]?.id || ""],
            operation_id: operationsData[0]?.id,
            location: "Београд, Центар",
            last_update: new Date().toISOString(),
          },
          {
            id: "2",
            name: "Тим Бета",
            code: "TEAM-002",
            description: "Тим за брзе интервенције",
            status: "deployed",
            leader_id: usersData[1]?.id || "",
            members: [usersData[1]?.id || "", usersData[3]?.id || ""],
            operation_id: operationsData[1]?.id,
            location: "Нови Сад, Периферија",
            last_update: new Date().toISOString(),
          },
          {
            id: "3",
            name: "Тим Гама",
            code: "TEAM-003",
            description: "Тим за прикупљање информација",
            status: "standby",
            leader_id: usersData[2]?.id || "",
            members: [usersData[2]?.id || "", usersData[0]?.id || ""],
            location: "Централа",
            last_update: new Date().toISOString(),
          },
        ]

        setTeams(exampleTeams)
      } catch (error) {
        console.error("Грешка при учитавању података:", error)
      }
    }

    fetchData()
  }, [])

  // Филтрирање тимова
  const filteredTeams = teams.filter(
    (team) =>
      team.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      team.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      team.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      team.location.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  // Додавање новог тима
  const handleAddTeam = async () => {
    // Валидација
    if (!newTeam.name || !newTeam.code || !newTeam.leader_id || newTeam.members.length === 0) {
      toast({
        title: "Грешка",
        description: "Молимо попуните сва обавезна поља",
        variant: "destructive",
      })
      return
    }

    setIsLoading(true)

    try {
      // Овде би требало да се повеже са базом података
      // За сада ћемо симулирати додавање
      const newTeamData: Team = {
        id: `${teams.length + 1}`,
        ...newTeam,
        last_update: new Date().toISOString(),
      }

      setTeams([...teams, newTeamData])
      setIsAddTeamOpen(false)

      // Ресетовањеforme
      setNewTeam({
        name: "",
        code: "",
        description: "",
        status: "standby",
        leader_id: "",
        members: [],
        operation_id: "",
        location: "",
      })

      toast({
        title: "Успешно",
        description: `Тим ${newTeam.name} је успешно додат`,
      })
    } catch (error: any) {
      toast({
        title: "Грешка",
        description: error.message || "Дошло је до грешке при додавању тима",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  // Приказ беџа за статус
  const renderStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return (
          <Badge className="bg-green-600 hover:bg-green-700 text-white border-green-700 animate-pulse">Активан</Badge>
        )
      case "deployed":
        return <Badge className="bg-red-600 hover:bg-red-700 text-white border-red-700">Распоређен</Badge>
      case "standby":
        return <Badge className="bg-amber-600 hover:bg-amber-700 text-white border-amber-700">Приправан</Badge>
      default:
        return null
    }
  }

  // Статистике тимова
  const activeTeams = teams.filter((t) => t.status === "active").length
  const deployedTeams = teams.filter((t) => t.status === "deployed").length
  const standbyTeams = teams.filter((t) => t.status === "standby").length

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-red-50">
      <div className="container mx-auto px-4 py-8 space-y-8">
        {/* Заглавље са грбом */}
        <div className="bg-gradient-to-r from-red-800 to-red-900 text-white rounded-lg shadow-2xl p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-lg">
                <img src="/images/design-mode/RBO%20GRB%281%29%281%29.svg" alt="РБО Грб" className="w-12 h-12" />
              </div>
              <div>
                <h1 className="text-3xl font-bold tracking-tight">Праћење тимова</h1>
                <p className="text-red-100 text-lg">Ресор за безбедносне операције • Министарство одбране</p>
              </div>
            </div>
            <Dialog open={isAddTeamOpen} onOpenChange={setIsAddTeamOpen}>
              <DialogTrigger asChild>
                <Button className="bg-white text-red-800 hover:bg-red-50 shadow-lg font-semibold">
                  <Plus className="mr-2 h-4 w-4" />
                  Нови тим
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[700px]">
                <DialogHeader>
                  <DialogTitle className="text-xl font-bold text-gray-900 flex items-center">
                    <Users className="mr-2 h-5 w-5 text-red-600" />
                    Додај нови теренски тим
                  </DialogTitle>
                  <DialogDescription className="text-gray-600">
                    Унесите податке за нови теренски тим за безбедносне операције
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-6 py-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="name" className="text-sm font-medium text-gray-700">
                        Назив тима *
                      </Label>
                      <Input
                        id="name"
                        value={newTeam.name}
                        onChange={(e) => setNewTeam({ ...newTeam, name: e.target.value })}
                        placeholder="Назив тима"
                        className="border-gray-300 focus:border-red-500 focus:ring-red-500"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="code" className="text-sm font-medium text-gray-700">
                        Шифра тима *
                      </Label>
                      <Input
                        id="code"
                        value={newTeam.code}
                        onChange={(e) => setNewTeam({ ...newTeam, code: e.target.value })}
                        placeholder="TEAM-XXX"
                        className="border-gray-300 focus:border-red-500 focus:ring-red-500"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="description" className="text-sm font-medium text-gray-700">
                      Опис
                    </Label>
                    <Textarea
                      id="description"
                      value={newTeam.description}
                      onChange={(e) => setNewTeam({ ...newTeam, description: e.target.value })}
                      placeholder="Опис тима и његове улоге"
                      className="border-gray-300 focus:border-red-500 focus:ring-red-500"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="status" className="text-sm font-medium text-gray-700">
                        Статус
                      </Label>
                      <Select
                        value={newTeam.status}
                        onValueChange={(value: "active" | "standby" | "deployed") =>
                          setNewTeam({ ...newTeam, status: value })
                        }
                      >
                        <SelectTrigger className="border-gray-300 focus:border-red-500 focus:ring-red-500">
                          <SelectValue placeholder="Изаберите статус" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="active">Активан</SelectItem>
                          <SelectItem value="deployed">Распоређен</SelectItem>
                          <SelectItem value="standby">Приправан</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="leader_id" className="text-sm font-medium text-gray-700">
                        Вођа тима *
                      </Label>
                      <Select
                        value={newTeam.leader_id}
                        onValueChange={(value) => setNewTeam({ ...newTeam, leader_id: value })}
                      >
                        <SelectTrigger className="border-gray-300 focus:border-red-500 focus:ring-red-500">
                          <SelectValue placeholder="Изаберите вођу тима" />
                        </SelectTrigger>
                        <SelectContent>
                          {users.map((user) => (
                            <SelectItem key={user.id} value={user.id}>
                              {user.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="members" className="text-sm font-medium text-gray-700">
                      Чланови тима *
                    </Label>
                    <Select
                      value={newTeam.members[0] || "default"}
                      onValueChange={(value) =>
                        setNewTeam({ ...newTeam, members: [value, ...newTeam.members.slice(1)] })
                      }
                    >
                      <SelectTrigger className="border-gray-300 focus:border-red-500 focus:ring-red-500">
                        <SelectValue placeholder="Изаберите члана тима" />
                      </SelectTrigger>
                      <SelectContent>
                        {users.map((user) => (
                          <SelectItem key={user.id} value={user.id}>
                            {user.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <div className="mt-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setNewTeam({ ...newTeam, members: [...newTeam.members, ""] })}
                        className="border-red-300 text-red-700 hover:bg-red-50"
                      >
                        Додај још чланова
                      </Button>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="operation_id" className="text-sm font-medium text-gray-700">
                        Повезана операција
                      </Label>
                      <Select
                        value={newTeam.operation_id || "none"}
                        onValueChange={(value) =>
                          setNewTeam({ ...newTeam, operation_id: value === "none" ? undefined : value })
                        }
                      >
                        <SelectTrigger className="border-gray-300 focus:border-red-500 focus:ring-red-500">
                          <SelectValue placeholder="Изаберите операцију" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none">Није повезано са операцијом</SelectItem>
                          {operations.map((operation) => (
                            <SelectItem key={operation.id} value={operation.id}>
                              {operation.code} - {operation.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="location" className="text-sm font-medium text-gray-700">
                        Локација *
                      </Label>
                      <Input
                        id="location"
                        value={newTeam.location}
                        onChange={(e) => setNewTeam({ ...newTeam, location: e.target.value })}
                        placeholder="Тренутна локација тима"
                        className="border-gray-300 focus:border-red-500 focus:ring-red-500"
                      />
                    </div>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsAddTeamOpen(false)} disabled={isLoading}>
                    Откажи
                  </Button>
                  <Button onClick={handleAddTeam} disabled={isLoading} className="bg-red-600 hover:bg-red-700">
                    {isLoading ? "Сачекајте..." : "Сачувај тим"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Статистике */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="bg-gradient-to-br from-green-600 to-green-700 text-white border-0 shadow-xl">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-100 text-sm font-medium">Активни тимови</p>
                  <p className="text-3xl font-bold">{activeTeams}</p>
                </div>
                <CheckCircle className="h-8 w-8 text-green-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-red-600 to-red-700 text-white border-0 shadow-xl">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-red-100 text-sm font-medium">Распоређени тимови</p>
                  <p className="text-3xl font-bold">{deployedTeams}</p>
                </div>
                <AlertTriangle className="h-8 w-8 text-red-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-amber-600 to-amber-700 text-white border-0 shadow-xl">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-amber-100 text-sm font-medium">Приправни тимови</p>
                  <p className="text-3xl font-bold">{standbyTeams}</p>
                </div>
                <Clock className="h-8 w-8 text-amber-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-blue-600 to-blue-700 text-white border-0 shadow-xl">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-100 text-sm font-medium">Укупно тимова</p>
                  <p className="text-3xl font-bold">{teams.length}</p>
                </div>
                <Users className="h-8 w-8 text-blue-200" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Претрага */}
        <div className="flex w-full max-w-md items-center space-x-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="Претражи тимове..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 border-gray-300 focus:border-red-500 focus:ring-red-500"
            />
          </div>
        </div>

        {/* Картице тимова */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredTeams.map((team) => (
            <Card
              key={team.id}
              className="shadow-xl border-0 bg-white hover:shadow-2xl transition-all duration-300 hover:-translate-y-1"
            >
              <CardHeader className="bg-gradient-to-r from-gray-600 to-gray-700 text-white rounded-t-lg">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="flex items-center">
                      <Users className="mr-2 h-5 w-5" />
                      {team.name}
                    </CardTitle>
                    <CardDescription className="text-gray-200 font-mono">{team.code}</CardDescription>
                  </div>
                  {renderStatusBadge(team.status)}
                </div>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                <p className="text-sm text-gray-600">{team.description}</p>
                <div className="space-y-3">
                  <div className="flex items-center space-x-2">
                    <Users className="h-4 w-4 text-gray-400" />
                    <span className="text-sm font-medium text-gray-700">Вођа тима:</span>
                    <span className="text-sm text-gray-900">
                      {users.find((u) => u.id === team.leader_id)?.name || "-"}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Shield className="h-4 w-4 text-gray-400" />
                    <span className="text-sm font-medium text-gray-700">Операција:</span>
                    <span className="text-sm text-gray-900">
                      {team.operation_id
                        ? operations.find((o) => o.id === team.operation_id)?.name || "-"
                        : "Није додељено"}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <MapPin className="h-4 w-4 text-gray-400" />
                    <span className="text-sm font-medium text-gray-700">Локација:</span>
                    <span className="text-sm text-gray-900">{team.location}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Clock className="h-4 w-4 text-gray-400" />
                    <span className="text-sm font-medium text-gray-700">Последње ажурирање:</span>
                    <span className="text-sm text-gray-900">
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
                    <Activity className="h-4 w-4 text-gray-400" />
                    <span className="text-sm font-medium text-gray-700">Чланова:</span>
                    <span className="text-sm text-gray-900">{team.members.filter((m) => m).length}</span>
                  </div>
                </div>
                <div className="pt-4 border-t border-gray-200">
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full border-red-300 text-red-700 hover:bg-red-50 bg-transparent"
                  >
                    Детаљи тима
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredTeams.length === 0 && (
          <Card className="shadow-xl border-0 bg-white">
            <CardContent className="p-12 text-center">
              <Users className="mx-auto h-16 w-16 text-gray-300 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Нема пронађених тимова</h3>
              <p className="text-gray-500 mb-6">Додајте нови тим или промените критеријуме претраге</p>
              <Button onClick={() => setIsAddTeamOpen(true)} className="bg-red-600 hover:bg-red-700">
                <Plus className="mr-2 h-4 w-4" />
                Додај први тим
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
