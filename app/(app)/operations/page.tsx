"use client"

import { Suspense, useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Search, Plus, Shield, Calendar, CheckCircle, AlertTriangle, Building2, Home } from "lucide-react"
import type { Operation } from "@/types"
import { getOperations } from "@/lib/operations-service"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { createOperation } from "@/lib/operations-service"
import { useToast } from "@/hooks/use-toast"
import { getUsers } from "@/lib/users-service"
import type { User as UserType } from "@/types"
import { useRouter, useSearchParams } from "next/navigation"

function OperationsPageInner() {
  const [searchTerm, setSearchTerm] = useState("")
  const [operations, setOperations] = useState<Operation[]>([])
  const [users, setUsers] = useState<UserType[]>([])
  const [isAddOperationOpen, setIsAddOperationOpen] = useState(false)
  const [isViewOperationOpen, setIsViewOperationOpen] = useState(false)
  const [isPrintOperationOpen, setIsPrintOperationOpen] = useState(false)
  const [selectedOperation, setSelectedOperation] = useState<Operation | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [newOperation, setNewOperation] = useState({
    code: "",
    name: "",
    description: "",
    location: "",
    status: "planned" as const,
    priority: "medium" as const,
    start_date: new Date().toISOString().split("T")[0],
    lead_by: "",
  })
  const { toast } = useToast()
  const router = useRouter()

  const searchParams = useSearchParams()
  const statusFromUrl = searchParams.get("status")

  // Постави default tab на основу URL параметра
  const defaultTab =
    statusFromUrl && ["active", "planned", "completed"].includes(statusFromUrl) ? statusFromUrl : "active"

  // Учитавање операција
  useEffect(() => {
    const fetchOperations = async () => {
      const operationsData = await getOperations()
      setOperations(operationsData)
    }

    const fetchUsers = async () => {
      const usersData = await getUsers()
      setUsers(usersData)
    }

    fetchOperations()
    fetchUsers()
  }, [])

  // Филтрирање операција
  const filteredOperations = operations.filter(
    (op) =>
      op.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      op.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      op.location?.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  // Филтрирање по статусу
  const activeOperations = filteredOperations.filter((op) => op.status === "active")
  const plannedOperations = filteredOperations.filter((op) => op.status === "planned")
  const completedOperations = filteredOperations.filter((op) => op.status === "completed")

  // Статистике
  const operationStats = {
    total: operations.length,
    active: activeOperations.length,
    planned: plannedOperations.length,
    completed: completedOperations.length,
    thisWeek: operations.filter((op) => new Date(op.created_at) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000))
      .length,
  }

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

  // Функција за добијање имена корисника
  const getUserName = (operation: Operation) => {
    if (operation.lead_user?.name) {
      return operation.lead_user.name
    }

    // Fallback - тражи корисника у листи корисника
    const user = users.find((u) => u.id === operation.lead_by)
    return user?.name || user?.username || "Непознат"
  }

  // Додавање нове операције
  const handleAddOperation = async () => {
    // Валидација
    if (!newOperation.code || !newOperation.name || !newOperation.location || !newOperation.start_date) {
      toast({
        title: "Грешка",
        description: "Молимо попуните сва обавезна поља",
        variant: "destructive",
      })
      return
    }

    setIsLoading(true)

    try {
      const result = await createOperation({
        code: newOperation.code,
        name: newOperation.name,
        description: newOperation.description,
        location: newOperation.location,
        status: newOperation.status,
        priority: newOperation.priority,
        start_date: new Date(newOperation.start_date).toISOString(),
        lead_by: newOperation.lead_by,
      })

      if (result.success) {
        setOperations([...operations, result.operation])
        setIsAddOperationOpen(false)

        // Ресетовање forme
        setNewOperation({
          code: "",
          name: "",
          description: "",
          location: "",
          status: "planned",
          priority: "medium",
          start_date: new Date().toISOString().split("T")[0],
          lead_by: "",
        })

        toast({
          title: "Успешно",
          description: `Операција ${newOperation.name} је успешно додата`,
        })
      } else {
        toast({
          title: "Грешка",
          description: result.message,
          variant: "destructive",
        })
      }
    } catch (error: any) {
      toast({
        title: "Грешка",
        description: error.message || "Дошло је до грешке при додавању операције",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  // Преглед детаља операције
  const handleViewOperation = (id: string) => {
    router.push(`/operations/${id}`)
  }

  // Преглед операције
  const handlePreviewOperation = (operation: Operation) => {
    setSelectedOperation(operation)
    setIsViewOperationOpen(true)
  }

  // Штампање операције
  const handlePrintOperation = (operation: Operation) => {
    setSelectedOperation(operation)
    setIsPrintOperationOpen(true)
  }

  // Функција за штампање
  const printOperation = async () => {
    if (!selectedOperation) return

    const leadUserName = getUserName(selectedOperation)

    const getStatusText = (status: string) => {
      switch (status) {
        case "active":
          return "АКТИВНА ОПЕРАЦИЈА"
        case "planned":
          return "ПЛАНИРАНА ОПЕРАЦИЈА"
        case "completed":
          return "ЗАВРШЕНА ОПЕРАЦИЈА"
        default:
          return "БЕЗБЕДНОСНА ОПЕРАЦИЈА"
      }
    }

    // Учитавамо SVG фајл и конвертујемо га у base64
    let grbBase64 = ""
    try {
      const response = await fetch("/images/grb-ministarstva-odbrane.svg")
      if (response.ok) {
        const svgText = await response.text()
        grbBase64 = `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(svgText)))}`
      }
    } catch (error) {
      console.error("Грешка при учитавању грба:", error)
      // Fallback грб ако се не може учитати оригинални
      grbBase64 =
        "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIiB3aWR0aD0iODAiIGhlaWdodD0iODAiPjxjaXJjbGUgY3g9IjUwIiBjeT0iNTAiIHI9IjQ1IiBmaWxsPSIjOEIwMDAwIiBzdHJva2U9IiNGRkQ3MDAiIHN0cm9rZS13aWR0aD0iMyIvPjxwb2x5Z29uIHBvaW50cz0iNTAsMTUgNjAsMzUgODAsMzUgNjUsNTAgNzAsNzAgNTAsNjAgMzAsNzAgMzUsNTAgMjAsMzUgNDAsMzUiIGZpbGw9IiNGRkQ3MDAiLz48Y2lyY2xlIGN4PSI1MCIgY3k9IjUwIiByPSIxNSIgZmlsbD0iIzhCMDAwMCIvPjx0ZXh0IHg9IjUwIiB5PSI1NSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZmlsbD0iI0ZGRDcwMCIgZm9udC1zaXplPSIxMiIgZm9udC13ZWlnaHQ9ImJvbGQiPlJTPC90ZXh0Pjwvc3ZnPg=="
    }

    const printWindow = window.open("", "_blank")
    if (!printWindow) return

    printWindow.document.write(`
      <!DOCTYPE html>
      <html lang="sr">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${getStatusText(selectedOperation.status)}</title>
        <style>
          @page {
            size: A4;
            margin: 2cm;
          }
          
          * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }
          
          body {
            font-family: 'Times New Roman', serif;
            font-size: 12px;
            line-height: 1.6;
            color: #000;
            background: white;
          }
          
          .header {
            text-align: center;
            margin-bottom: 30px;
            border-bottom: 2px solid #000;
            padding-bottom: 20px;
          }
          
          .logo {
            width: 80px;
            height: 80px;
            margin: 0 auto 15px;
            display: block;
          }
          
          .institution {
            font-size: 16px;
            font-weight: bold;
            text-transform: uppercase;
            margin-bottom: 5px;
          }
          
          .ministry {
            font-size: 14px;
            font-weight: bold;
            text-transform: uppercase;
            margin-bottom: 5px;
          }
          
          .department {
            font-size: 14px;
            font-weight: bold;
            text-transform: uppercase;
            margin-bottom: 20px;
          }
          
          .operation-title {
            font-size: 16px;
            font-weight: bold;
            text-transform: uppercase;
            text-decoration: underline;
            margin-bottom: 10px;
          }
          
          .operation-subtitle {
            font-size: 14px;
            font-weight: bold;
            margin-bottom: 20px;
          }
          
          .info-section {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 20px;
            margin-bottom: 30px;
            padding: 15px;
            border: 1px solid #ccc;
            background-color: #f9f9f9;
          }
          
          .info-item {
            display: flex;
            flex-direction: column;
          }
          
          .info-label {
            font-size: 12px;
            font-weight: bold;
            margin-bottom: 5px;
            text-transform: uppercase;
          }
          
          .info-value {
            font-size: 12px;
            padding: 5px;
            border-bottom: 1px solid #666;
          }
          
          .content-section {
            margin-bottom: 40px;
          }
          
          .content-title {
            font-size: 14px;
            font-weight: bold;
            text-transform: uppercase;
            margin-bottom: 15px;
            border-bottom: 1px solid #000;
            padding-bottom: 5px;
          }
          
          .content-text {
            font-size: 12px;
            line-height: 1.8;
            text-align: justify;
            text-indent: 1.5cm;
            margin-bottom: 15px;
          }
          
          .signature-section {
            margin-top: 50px;
            display: flex;
            justify-content: flex-end;
          }
          
          .signature-box {
            text-align: center;
            min-width: 200px;
          }
          
          .signature-line {
            border-bottom: 1px solid #000;
            margin-bottom: 10px;
            height: 40px;
          }
          
          .signature-text {
            font-size: 12px;
            font-weight: bold;
          }
          
          .footer {
            position: fixed;
            bottom: 1cm;
            left: 2cm;
            right: 2cm;
            text-align: center;
            font-size: 10px;
            color: #666;
            border-top: 1px solid #ccc;
            padding-top: 10px;
          }
          
          @media print {
            body { -webkit-print-color-adjust: exact; }
            .no-print { display: none; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <img src="${grbBase64}" alt="Грб Министарства одбране" class="logo" />
          <div class="institution">Република Србија</div>
          <div class="ministry">Министарство одбране</div>
          <div class="department">Ресор за безбедносне операције</div>
          <div class="operation-title">${getStatusText(selectedOperation.status)}</div>
          <div class="operation-subtitle">${selectedOperation.name}</div>
        </div>

        <div class="info-section">
          <div class="info-item">
            <div class="info-label">Шифра операције:</div>
            <div class="info-value">${selectedOperation.code}</div>
          </div>
          <div class="info-item">
            <div class="info-label">Статус операције:</div>
            <div class="info-value">${
              selectedOperation.status === "active"
                ? "Активна"
                : selectedOperation.status === "planned"
                  ? "Планирана"
                  : selectedOperation.status === "completed"
                    ? "Завршена"
                    : selectedOperation.status
            }</div>
          </div>
          <div class="info-item">
            <div class="info-label">Локација:</div>
            <div class="info-value">${selectedOperation.location || "-"}</div>
          </div>
          <div class="info-item">
            <div class="info-label">Приоритет:</div>
            <div class="info-value">${
              selectedOperation.priority === "high"
                ? "Висок"
                : selectedOperation.priority === "medium"
                  ? "Средњи"
                  : selectedOperation.priority === "low"
                    ? "Низак"
                    : selectedOperation.priority
            }</div>
          </div>
          <div class="info-item">
            <div class="info-label">Датум почетка:</div>
            <div class="info-value">${new Date(selectedOperation.start_date).toLocaleDateString("sr-RS")}</div>
          </div>
          <div class="info-item">
            <div class="info-label">Вођа операције:</div>
            <div class="info-value">${leadUserName}</div>
          </div>
        </div>

        <div class="content-section">
          <div class="content-title">Опис операције</div>
          <div class="content-text">${selectedOperation.description || "Нема описа операције."}</div>
        </div>

        <div class="signature-section">
          <div class="signature-box">
            <div class="signature-line"></div>
            <div class="signature-text">Командант операције</div>
            <div class="signature-text">${leadUserName}</div>
          </div>
        </div>

        <div class="footer">
          <div>Република Србија • Министарство одбране • Ресор за безбедносне операције</div>
          <div>Конфиденцијални документ • Само за службену употребу</div>
        </div>

        <script>
          window.onload = function() {
            setTimeout(function() {
              window.print();
              window.onafterprint = function() {
                window.close();
              }
            }, 1000);
          }
        </script>
      </body>
      </html>
    `)

    printWindow.document.close()
  }

  return (
    <div className="space-y-6">
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
        <div className="container mx-auto p-6 space-y-8">
          {/* Header Section */}
          <div className="bg-white/50 backdrop-blur-sm p-6 rounded-2xl shadow-xl border border-white/20">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="h-16 w-16 bg-gradient-to-r from-red-600 to-red-800 rounded-xl flex items-center justify-center shadow-lg">
                  <Shield className="h-8 w-8 text-white" />
                </div>
                <div>
                  <h1 className="text-4xl font-bold tracking-tight bg-gradient-to-r from-red-600 to-red-900 bg-clip-text text-transparent">
                    Безбедносне операције
                  </h1>
                  <p className="text-lg text-gray-600 flex items-center mt-2">
                    <Building2 className="h-5 w-5 mr-2 text-red-600" />
                    Ресор за безбедносне операције • Министарство одбране
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <Button
                  variant="outline"
                  onClick={() => router.push("/dashboard")}
                  className="bg-white/80 hover:bg-white border-red-200 text-red-700 shadow-sm"
                >
                  <Home className="h-4 w-4 mr-2" />
                  Назад на контролну таблу
                </Button>
                <Badge className="bg-red-50 text-red-700 border border-red-200 px-4 py-2 shadow-sm">
                  <Shield className="h-4 w-4 mr-2" />
                  Класификовано
                </Badge>
              </div>
            </div>
          </div>

          {/* Statistics Cards */}
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <Card className="relative overflow-hidden border-0 shadow-[0_10px_20px_rgba(220,38,38,0.15)] bg-gradient-to-br from-white to-gray-50 transform hover:translate-y-[-5px] transition-all duration-300 group">
              <div className="absolute top-0 right-0 w-24 h-24 bg-red-500/5 rounded-full -mr-12 -mt-12 group-hover:bg-red-500/10 transition-all duration-500"></div>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
                <CardTitle className="text-sm font-medium text-gray-600">Активне операције</CardTitle>
                <div className="h-10 w-10 bg-gradient-to-r from-red-500 to-red-700 rounded-xl flex items-center justify-center shadow-lg">
                  <Shield className="h-5 w-5 text-white" />
                </div>
              </CardHeader>
              <CardContent className="relative z-10">
                <div className="text-3xl font-bold mb-1 text-red-900">{operationStats.active}</div>
                <p className="text-xs text-gray-600">Тренутно активне</p>
              </CardContent>
            </Card>

            <Card className="relative overflow-hidden border-0 shadow-[0_10px_20px_rgba(37,99,235,0.15)] bg-gradient-to-br from-white to-gray-50 transform hover:translate-y-[-5px] transition-all duration-300 group">
              <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 rounded-full -mr-12 -mt-12 group-hover:bg-blue-500/10 transition-all duration-500"></div>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
                <CardTitle className="text-sm font-medium text-gray-600">Планиране операције</CardTitle>
                <div className="h-10 w-10 bg-gradient-to-r from-blue-500 to-blue-700 rounded-xl flex items-center justify-center shadow-lg">
                  <Calendar className="h-5 w-5 text-white" />
                </div>
              </CardHeader>
              <CardContent className="relative z-10">
                <div className="text-3xl font-bold mb-1 text-blue-900">{operationStats.planned}</div>
                <p className="text-xs text-gray-600">У планирању</p>
              </CardContent>
            </Card>

            <Card className="relative overflow-hidden border-0 shadow-[0_10px_20px_rgba(34,197,94,0.15)] bg-gradient-to-br from-white to-gray-50 transform hover:translate-y-[-5px] transition-all duration-300 group">
              <div className="absolute top-0 right-0 w-24 h-24 bg-green-500/5 rounded-full -mr-12 -mt-12 group-hover:bg-green-500/10 transition-all duration-500"></div>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
                <CardTitle className="text-sm font-medium text-gray-600">Завршене операције</CardTitle>
                <div className="h-10 w-10 bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl flex items-center justify-center shadow-lg">
                  <CheckCircle className="h-5 w-5 text-white" />
                </div>
              </CardHeader>
              <CardContent className="relative z-10">
                <div className="text-3xl font-bold mb-1 text-emerald-800">{operationStats.completed}</div>
                <p className="text-xs text-gray-600">Успешно завршене</p>
              </CardContent>
            </Card>

            <Card className="relative overflow-hidden border-0 shadow-[0_10px_20px_rgba(107,114,128,0.15)] bg-gradient-to-br from-white to-gray-50 transform hover:translate-y-[-5px] transition-all duration-300 group">
              <div className="absolute top-0 right-0 w-24 h-24 bg-gray-500/5 rounded-full -mr-12 -mt-12 group-hover:bg-gray-500/10 transition-all duration-500"></div>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
                <CardTitle className="text-sm font-medium text-gray-600">Укупно операција</CardTitle>
                <div className="h-10 w-10 bg-gradient-to-r from-gray-500 to-gray-700 rounded-xl flex items-center justify-center shadow-lg">
                  <AlertTriangle className="h-5 w-5 text-white" />
                </div>
              </CardHeader>
              <CardContent className="relative z-10">
                <div className="text-3xl font-bold mb-1 text-gray-800">{operationStats.total}</div>
                <p className="text-xs text-gray-600">Све операције</p>
              </CardContent>
            </Card>
          </div>

          {/* Search and Add Section */}
          <Card className="border-0 shadow-2xl bg-white/90 backdrop-blur-sm">
            <CardHeader className="pb-4 border-b border-gray-100">
              <div className="flex justify-between items-center">
                <div className="flex items-center space-x-3">
                  <div className="h-10 w-10 bg-gradient-to-r from-red-500 to-red-700 rounded-xl flex items-center justify-center shadow-lg">
                    <Search className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <CardTitle className="text-xl font-bold text-gray-800">Претрага и управљање</CardTitle>
                    <CardDescription className="text-gray-600">
                      Претражите и управљајте безбедносним операцијама
                    </CardDescription>
                  </div>
                </div>
                <Dialog open={isAddOperationOpen} onOpenChange={setIsAddOperationOpen}>
                  <DialogTrigger asChild>
                    <Button className="bg-red-600 hover:bg-red-700 shadow-lg">
                      <Plus className="mr-2 h-4 w-4" />
                      Нова операција
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[600px]">
                    <DialogHeader>
                      <DialogTitle className="flex items-center space-x-2">
                        <Shield className="h-5 w-5 text-red-600" />
                        <span>Додај нову операцију</span>
                      </DialogTitle>
                      <DialogDescription>Унесите податке за нову безбедносну операцију</DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="code">Шифра операције</Label>
                          <Input
                            id="code"
                            value={newOperation.code}
                            onChange={(e) => setNewOperation({ ...newOperation, code: e.target.value })}
                            placeholder="OP-001"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="name">Назив операције</Label>
                          <Input
                            id="name"
                            value={newOperation.name}
                            onChange={(e) => setNewOperation({ ...newOperation, name: e.target.value })}
                            placeholder="Назив операције"
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="description">Опис</Label>
                        <Textarea
                          id="description"
                          value={newOperation.description}
                          onChange={(e) => setNewOperation({ ...newOperation, description: e.target.value })}
                          placeholder="Опис операције"
                          rows={4}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="location">Локација</Label>
                        <Input
                          id="location"
                          value={newOperation.location}
                          onChange={(e) => setNewOperation({ ...newOperation, location: e.target.value })}
                          placeholder="Локација операције"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="status">Статус</Label>
                          <Select
                            value={newOperation.status}
                            onValueChange={(value: "active" | "planned" | "completed") =>
                              setNewOperation({ ...newOperation, status: value })
                            }
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Изаберите статус" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="active">Активна</SelectItem>
                              <SelectItem value="planned">Планирана</SelectItem>
                              <SelectItem value="completed">Завршена</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="priority">Приоритет</Label>
                          <Select
                            value={newOperation.priority}
                            onValueChange={(value: "low" | "medium" | "high") =>
                              setNewOperation({ ...newOperation, priority: value })
                            }
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Изаберите приоритет" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="low">Низак</SelectItem>
                              <SelectItem value="medium">Средњи</SelectItem>
                              <SelectItem value="high">Висок</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="start_date">Датум почетка</Label>
                          <Input
                            id="start_date"
                            type="date"
                            value={newOperation.start_date}
                            onChange={(e) => setNewOperation({ ...newOperation, start_date: e.target.value })}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="lead_by">Вођа операције</Label>
                          <Select
                            value={newOperation.lead_by}
                            onValueChange={(value) => setNewOperation({ ...newOperation, lead_by: value })}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Изаберите вођу операције" />
                            </SelectTrigger>
                            <SelectContent>
                              {users.map((user) => (
                                <SelectItem key={user.id} value={user.id}>
                                  {user.name || user.username}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    </div>
                    <DialogFooter>
                      <Button variant="outline" onClick={() => setIsAddOperationOpen(false)}>
                        Откажи
                      </Button>
                      <Button onClick={handleAddOperation} disabled={isLoading}>
                        {isLoading ? "Додајем..." : "Додај"}
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
          </Card>
        </div>
      </div>
    </div>
  )
}

export default function OperationsPage() {
  return (
    <Suspense fallback={null}>
      <OperationsPageInner />
    </Suspense>
  )
}
