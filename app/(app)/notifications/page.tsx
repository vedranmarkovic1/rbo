"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Bell, AlertTriangle, Info, CheckCircle, X, Shield, Clock, Calendar } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

export default function NotificationsPage() {
  const { toast } = useToast()
  const [notifications, setNotifications] = useState([
    {
      id: 1,
      title: "Нова операција додељена",
      message: "Додељена вам је нова операција 'Операција Феникс' са високим приоритетом.",
      type: "info",
      priority: "high",
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
      read: false,
      category: "Операције",
    },
    {
      id: 2,
      title: "Извештај за преглед",
      message: "Теренски извештај од 15.01.2025. чека ваш преглед и одобрење.",
      type: "warning",
      priority: "medium",
      timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000),
      read: false,
      category: "Извештаји",
    },
    {
      id: 3,
      title: "Обука завршена успешно",
      message: "Успеšно сте завршили курс 'Основна обука за теренске операције'.",
      type: "success",
      priority: "low",
      timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      read: true,
      category: "Обука",
    },
    {
      id: 4,
      title: "Систем одржавање",
      message: "Планирано је одржавање система сутра од 02:00 до 04:00.",
      type: "info",
      priority: "medium",
      timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      read: true,
      category: "Систем",
    },
    {
      id: 5,
      title: "Безбедносно упозорење",
      message: "Детектована је сумњива активност у сектору 7. Потребна је хитна провера.",
      type: "error",
      priority: "high",
      timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      read: false,
      category: "Безбедност",
    },
  ])

  const [filter, setFilter] = useState("all")

  const unreadCount = notifications.filter((n) => !n.read).length
  const highPriorityCount = notifications.filter((n) => n.priority === "high" && !n.read).length

  const filteredNotifications = notifications.filter((notification) => {
    if (filter === "all") return true
    if (filter === "unread") return !notification.read
    if (filter === "high") return notification.priority === "high"
    return notification.type === filter
  })

  const markAsRead = (id: number) => {
    setNotifications((prev) =>
      prev.map((notification) => (notification.id === id ? { ...notification, read: true } : notification)),
    )
  }

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((notification) => ({ ...notification, read: true })))
    toast({
      title: "Успешно",
      description: "Све нотификације су означене као прочитане",
    })
  }

  const deleteNotification = (id: number) => {
    setNotifications((prev) => prev.filter((notification) => notification.id !== id))
    toast({
      title: "Успешно",
      description: "Нотификација је обрисана",
    })
  }

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "success":
        return <CheckCircle className="h-5 w-5 text-green-600" />
      case "warning":
        return <AlertTriangle className="h-5 w-5 text-amber-600" />
      case "error":
        return <AlertTriangle className="h-5 w-5 text-red-600" />
      default:
        return <Info className="h-5 w-5 text-blue-600" />
    }
  }

  const getNotificationColor = (type: string, priority: string) => {
    if (priority === "high") {
      return "border-l-4 border-l-red-500 bg-red-50/50"
    }
    switch (type) {
      case "success":
        return "border-l-4 border-l-green-500 bg-green-50/50"
      case "warning":
        return "border-l-4 border-l-amber-500 bg-amber-50/50"
      case "error":
        return "border-l-4 border-l-red-500 bg-red-50/50"
      default:
        return "border-l-4 border-l-blue-500 bg-blue-50/50"
    }
  }

  const formatTimestamp = (timestamp: Date) => {
    const now = new Date()
    const diff = now.getTime() - timestamp.getTime()
    const hours = Math.floor(diff / (1000 * 60 * 60))
    const days = Math.floor(hours / 24)

    if (days > 0) {
      return `пре ${days} дан${days > 1 ? "а" : ""}`
    } else if (hours > 0) {
      return `пре ${hours} сат${hours > 1 ? "и" : ""}`
    } else {
      return "управо сада"
    }
  }

  return (
    <div className="space-y-6 bg-gray-50">
      {/* Header Section */}
      <div className="bg-white p-6 rounded-2xl shadow-xl border border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="h-16 w-16 bg-gradient-to-r from-blue-600 to-blue-800 rounded-xl flex items-center justify-center shadow-lg relative">
              <Bell className="h-8 w-8 text-white" />
              {unreadCount > 0 && (
                <div className="absolute -top-2 -right-2 h-6 w-6 bg-red-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-xs font-bold">{unreadCount}</span>
                </div>
              )}
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-gray-900">Нотификације</h1>
              <p className="text-gray-600 mt-1">Управљајте вашим обавештењима</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <Badge className="bg-blue-50 text-blue-700 border border-blue-200 px-4 py-2 shadow-sm">
              <Shield className="h-4 w-4 mr-2" />
              Безбедно
            </Badge>
            {highPriorityCount > 0 && (
              <Badge className="bg-red-50 text-red-700 border border-red-200 px-4 py-2 shadow-sm">
                <AlertTriangle className="h-4 w-4 mr-2" />
                {highPriorityCount} хитно
              </Badge>
            )}
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid gap-6 md:grid-cols-4">
          <Card className="bg-white border-gray-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Укупно</CardTitle>
              <Bell className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900">{notifications.length}</div>
            </CardContent>
          </Card>

          <Card className="bg-white border-gray-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Непрочитано</CardTitle>
              <div className="h-4 w-4 bg-red-500 rounded-full"></div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900">{unreadCount}</div>
            </CardContent>
          </Card>

          <Card className="bg-white border-gray-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Висок приоритет</CardTitle>
              <AlertTriangle className="h-4 w-4 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900">{highPriorityCount}</div>
            </CardContent>
          </Card>

          <Card className="bg-white border-gray-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Прочитано</CardTitle>
              <CheckCircle className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900">{notifications.length - unreadCount}</div>
            </CardContent>
          </Card>
        </div>

        {/* Filter and Actions */}
        <Card className="bg-white border-gray-200">
          <CardHeader className="pb-4 border-b border-gray-200">
            <div className="flex justify-between items-center">
              <div className="flex items-center space-x-3">
                <div className="h-10 w-10 bg-gradient-to-r from-blue-500 to-blue-700 rounded-xl flex items-center justify-center shadow-lg">
                  <Bell className="h-5 w-5 text-white" />
                </div>
                <div>
                  <CardTitle className="text-xl font-bold text-gray-900">Филтрирање и акције</CardTitle>
                  <CardDescription className="text-gray-600">Управљајте вашим нотификацијама</CardDescription>
                </div>
              </div>
              <Button onClick={markAllAsRead} className="bg-blue-600 hover:bg-blue-700 text-white">
                Означи све као прочитано
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-6">
            <div className="flex flex-wrap gap-2">
              <Button
                variant={filter === "all" ? "default" : "outline"}
                onClick={() => setFilter("all")}
                className={filter === "all" ? "bg-blue-600 hover:bg-blue-700 text-white" : ""}
              >
                Све ({notifications.length})
              </Button>
              <Button
                variant={filter === "unread" ? "default" : "outline"}
                onClick={() => setFilter("unread")}
                className={filter === "unread" ? "bg-blue-600 hover:bg-blue-700 text-white" : ""}
              >
                Непрочитано ({unreadCount})
              </Button>
              <Button
                variant={filter === "high" ? "default" : "outline"}
                onClick={() => setFilter("high")}
                className={filter === "high" ? "bg-blue-600 hover:bg-blue-700 text-white" : ""}
              >
                Висок приоритет ({highPriorityCount})
              </Button>
              <Button
                variant={filter === "info" ? "default" : "outline"}
                onClick={() => setFilter("info")}
                className={filter === "info" ? "bg-blue-600 hover:bg-blue-700 text-white" : ""}
              >
                Информације
              </Button>
              <Button
                variant={filter === "warning" ? "default" : "outline"}
                onClick={() => setFilter("warning")}
                className={filter === "warning" ? "bg-blue-600 hover:bg-blue-700 text-white" : ""}
              >
                Упозорења
              </Button>
              <Button
                variant={filter === "error" ? "default" : "outline"}
                onClick={() => setFilter("error")}
                className={filter === "error" ? "bg-blue-600 hover:bg-blue-700 text-white" : ""}
              >
                Грешке
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Notifications List */}
        <Card className="bg-white border-gray-200">
          <CardHeader className="pb-4 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="h-10 w-10 bg-gradient-to-r from-blue-500 to-blue-700 rounded-xl flex items-center justify-center shadow-lg">
                <Bell className="h-5 w-5 text-white" />
              </div>
              <div>
                <CardTitle className="text-xl font-bold text-gray-900">Листа нотификација</CardTitle>
                <CardDescription className="text-gray-600">
                  Приказано: {filteredNotifications.length} од {notifications.length}
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {filteredNotifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12">
                <Bell className="h-16 w-16 text-gray-300 mb-4" />
                <p className="text-lg font-medium text-gray-500">Нема нотификација за приказ</p>
                <p className="text-gray-600">Промените филтер да видите друге нотификације</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-200">
                {filteredNotifications.map((notification) => (
                  <div
                    key={notification.id}
                    className={`p-6 hover:bg-gray-100 transition-colors duration-200 ${getNotificationColor(notification.type, notification.priority)} ${!notification.read ? "bg-blue-50/30" : ""}`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-start space-x-4 flex-1">
                        <div className="flex-shrink-0 mt-1">{getNotificationIcon(notification.type)}</div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center space-x-2 mb-2">
                            <h3
                              className={`text-lg font-semibold ${!notification.read ? "text-gray-900" : "text-gray-700"}`}
                            >
                              {notification.title}
                            </h3>
                            {!notification.read && <div className="h-2 w-2 bg-blue-600 rounded-full"></div>}
                            <Badge variant="outline" className="bg-gray-50 text-gray-700 border-gray-200">
                              {notification.category}
                            </Badge>
                            {notification.priority === "high" && (
                              <Badge className="bg-red-100 text-red-800 border border-red-200">Хитно</Badge>
                            )}
                          </div>
                          <p className="text-gray-600 mb-3">{notification.message}</p>
                          <div className="flex items-center space-x-4 text-sm text-gray-600">
                            <div className="flex items-center space-x-1">
                              <Clock className="h-4 w-4" />
                              <span>{formatTimestamp(notification.timestamp)}</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <Calendar className="h-4 w-4" />
                              <span>{notification.timestamp.toLocaleDateString("sr-RS")}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2 ml-4">
                        {!notification.read && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => markAsRead(notification.id)}
                            className="text-blue-700 border-blue-300 hover:bg-blue-50"
                          >
                            Означи као прочитано
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteNotification(notification.id)}
                          className="text-red-500 hover:text-red-600 hover:bg-red-50"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
