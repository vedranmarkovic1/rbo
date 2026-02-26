"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Download, Filter, Search, User, Shield, FileText, MapPin, Trash2, Eye } from "lucide-react"
import { format } from "date-fns"
import { sr } from "date-fns/locale"

interface ActivityLog {
  id: string
  action: string
  user_name: string
  user_rank: string
  timestamp: string
  details: string
  action_type: "create" | "update" | "delete" | "view" | "login" | "logout"
  table_name: string
  record_id?: string
}

export default function ActivityLogPage() {
  const [activities, setActivities] = useState<ActivityLog[]>([])
  const [filteredActivities, setFilteredActivities] = useState<ActivityLog[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [actionTypeFilter, setActionTypeFilter] = useState("all")
  const [tableFilter, setTableFilter] = useState("all")
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 20

  useEffect(() => {
    loadActivities()
  }, [])

  useEffect(() => {
    filterActivities()
  }, [activities, searchTerm, actionTypeFilter, tableFilter])

  const loadActivities = async () => {
    setIsLoading(true)
    try {
      // Симулирамо учитавање података
      setTimeout(() => {
        const mockActivities: ActivityLog[] = [
          {
            id: "1",
            action: "Креирана нова тражена особа",
            user_name: "Марко Петровић",
            user_rank: "Инспектор",
            timestamp: new Date().toISOString(),
            details: "Додата тражена особа: Јован Јовановић",
            action_type: "create",
            table_name: "wanted_persons",
            record_id: "wp_001",
          },
          {
            id: "2",
            action: "Обрисана операција",
            user_name: "Ана Николић",
            user_rank: "Командир",
            timestamp: new Date(Date.now() - 3600000).toISOString(),
            details: "Обрисана операција: Операција Феникс",
            action_type: "delete",
            table_name: "operations",
            record_id: "op_123",
          },
          {
            id: "3",
            action: "Приступ извештају",
            user_name: "Петар Стојановић",
            user_rank: "Аналитичар",
            timestamp: new Date(Date.now() - 7200000).toISOString(),
            details: "Приступљено извештају #R-2025-001",
            action_type: "view",
            table_name: "reports",
            record_id: "r_001",
          },
          {
            id: "4",
            action: "Ажурирани подаци корисника",
            user_name: "Милица Јовановић",
            user_rank: "Администратор",
            timestamp: new Date(Date.now() - 10800000).toISOString(),
            details: "Ажурирани подаци за корисника: Драган Милић",
            action_type: "update",
            table_name: "users",
            record_id: "u_045",
          },
          {
            id: "5",
            action: "Пријава у систем",
            user_name: "Александар Поповић",
            user_rank: "Оперативац",
            timestamp: new Date(Date.now() - 14400000).toISOString(),
            details: "Успешна пријава у систем",
            action_type: "login",
            table_name: "auth_sessions",
            record_id: "s_789",
          },
        ]
        setActivities(mockActivities)
        setIsLoading(false)
      }, 1000)
    } catch (error) {
      console.error("Грешка при учитавању активности:", error)
      setIsLoading(false)
    }
  }

  const filterActivities = () => {
    let filtered = activities

    if (searchTerm) {
      filtered = filtered.filter(
        (activity) =>
          activity.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
          activity.user_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          activity.details.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    }

    if (actionTypeFilter !== "all") {
      filtered = filtered.filter((activity) => activity.action_type === actionTypeFilter)
    }

    if (tableFilter !== "all") {
      filtered = filtered.filter((activity) => activity.table_name === tableFilter)
    }

    setFilteredActivities(filtered)
    setCurrentPage(1)
  }

  const exportToCSV = () => {
    const csvContent = [
      ["Време", "Корисник", "Чин", "Акција", "Тип", "Табела", "Детаљи"].join(","),
      ...filteredActivities.map((activity) =>
        [
          format(new Date(activity.timestamp), "dd.MM.yyyy HH:mm:ss", { locale: sr }),
          activity.user_name,
          activity.user_rank,
          activity.action,
          activity.action_type,
          activity.table_name,
          activity.details,
        ].join(","),
      ),
    ].join("\n")

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
    const link = document.createElement("a")
    const url = URL.createObjectURL(blob)
    link.setAttribute("href", url)
    link.setAttribute("download", `activity_log_${format(new Date(), "yyyy-MM-dd")}.csv`)
    link.style.visibility = "hidden"
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const getActionIcon = (actionType: string) => {
    switch (actionType) {
      case "create":
        return <Shield className="h-4 w-4 text-green-600" />
      case "update":
        return <FileText className="h-4 w-4 text-blue-600" />
      case "delete":
        return <Trash2 className="h-4 w-4 text-red-600" />
      case "view":
        return <Eye className="h-4 w-4 text-gray-600" />
      case "login":
        return <User className="h-4 w-4 text-purple-600" />
      case "logout":
        return <MapPin className="h-4 w-4 text-orange-600" />
      default:
        return <Shield className="h-4 w-4 text-gray-600" />
    }
  }

  const getActionBadgeColor = (actionType: string) => {
    switch (actionType) {
      case "create":
        return "bg-green-100 text-green-800"
      case "update":
        return "bg-blue-100 text-blue-800"
      case "delete":
        return "bg-red-100 text-red-800"
      case "view":
        return "bg-gray-100 text-gray-800"
      case "login":
        return "bg-purple-100 text-purple-800"
      case "logout":
        return "bg-orange-100 text-orange-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const paginatedActivities = filteredActivities.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)

  const totalPages = Math.ceil(filteredActivities.length / itemsPerPage)

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Дневник активности</h1>
            <p className="text-sm sm:text-base text-gray-600 mt-2">Преглед свих активности у систему</p>
          </div>
          <Button onClick={exportToCSV} className="bg-blue-600 hover:bg-blue-700">
            <Download className="h-4 w-4 mr-2" />
            Извези CSV
          </Button>
        </div>

        {/* Filters */}
        <Card className="bg-white border-gray-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-gray-900">
              <Filter className="h-5 w-5" />
              Филтери
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-900">Претрага</label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Претражи активности..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 bg-white text-gray-900 border-gray-300"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-900">Тип акције</label>
                <Select value={actionTypeFilter} onValueChange={setActionTypeFilter}>
                  <SelectTrigger className="bg-white text-gray-900 border-gray-300">
                    <SelectValue placeholder="Изабери тип" className="text-gray-900" />
                  </SelectTrigger>
                  <SelectContent className="bg-white text-gray-900 border-gray-300">
                    <SelectItem value="all">Све акције</SelectItem>
                    <SelectItem value="create">Креирање</SelectItem>
                    <SelectItem value="update">Ажурирање</SelectItem>
                    <SelectItem value="delete">Брисање</SelectItem>
                    <SelectItem value="view">Преглед</SelectItem>
                    <SelectItem value="login">Пријава</SelectItem>
                    <SelectItem value="logout">Одјава</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-900">Табела</label>
                <Select value={tableFilter} onValueChange={setTableFilter}>
                  <SelectTrigger className="bg-white text-gray-900 border-gray-300">
                    <SelectValue placeholder="Изабери табелу" className="text-gray-900" />
                  </SelectTrigger>
                  <SelectContent className="bg-white text-gray-900 border-gray-300">
                    <SelectItem value="all">Све табеле</SelectItem>
                    <SelectItem value="users">Корисници</SelectItem>
                    <SelectItem value="operations">Операције</SelectItem>
                    <SelectItem value="reports">Извештаји</SelectItem>
                    <SelectItem value="wanted_persons">Тражене особе</SelectItem>
                    <SelectItem value="persons_of_interest">Особе од интереса</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-900">Резултати</label>
                <div className="text-sm text-gray-600 bg-gray-50 p-2 rounded border border-gray-200">
                  Укупно: {filteredActivities.length} активности
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Activity List */}
        <Card className="bg-white border-gray-200">
          <CardHeader>
            <CardTitle className="text-gray-900">Активности</CardTitle>
            <CardDescription className="text-gray-600">
              Приказано {paginatedActivities.length} од {filteredActivities.length} активности
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {paginatedActivities.map((activity) => (
                <div
                  key={activity.id}
                  className="flex items-start space-x-4 p-4 bg-gray-50 border border-gray-200 rounded-lg hover:shadow-md transition-shadow"
                >
                  <div className="flex-shrink-0 mt-1">{getActionIcon(activity.action_type)}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900">{activity.action}</p>
                        <p className="text-xs text-gray-600 mt-1">{activity.details}</p>
                        <div className="flex items-center space-x-4 mt-2">
                          <span className="text-xs text-gray-600">
                            {activity.user_name} ({activity.user_rank})
                          </span>
                          <span className="text-xs text-gray-600">
                            {format(new Date(activity.timestamp), "dd.MM.yyyy HH:mm:ss", { locale: sr })}
                          </span>
                        </div>
                      </div>
                      <div className="flex flex-col items-end space-y-2">
                        <Badge className={`text-xs ${getActionBadgeColor(activity.action_type)}`}>
                          {activity.action_type}
                        </Badge>
                        <Badge variant="outline" className="text-xs text-gray-900 border-gray-300">
                          {activity.table_name}
                        </Badge>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between mt-6">
                <div className="text-sm text-gray-600">
                  Страница {currentPage} од {totalPages}
                </div>
                <div className="flex space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                    disabled={currentPage === 1}
                    className="text-gray-900 hover:text-blue-600 border-gray-300"
                  >
                    Претходна
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                    disabled={currentPage === totalPages}
                    className="text-gray-900 hover:text-blue-600 border-gray-300"
                  >
                    Следећа
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
