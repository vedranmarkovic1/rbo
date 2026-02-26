"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Plus, Search, Eye, Trash2, FileText, Calendar, User, Shield, Home, Printer } from "lucide-react"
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
import type { Report, Operation, User as UserType } from "@/types"
import { getReports, createReport, deleteReport } from "@/lib/reports-service"
import { getOperations } from "@/lib/operations-service"
import { getUsers } from "@/lib/users-service"
import { Badge } from "@/components/ui/badge"
import { useRouter } from "next/navigation"

export default function FieldReportsPage() {
  const router = useRouter()
  const [reports, setReports] = useState<Report[]>([])
  const [operations, setOperations] = useState<Operation[]>([])
  const [users, setUsers] = useState<UserType[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [isAddReportOpen, setIsAddReportOpen] = useState(false)
  const [isViewReportOpen, setIsViewReportOpen] = useState(false)
  const [isPrintReportOpen, setIsPrintReportOpen] = useState(false)
  const [selectedReport, setSelectedReport] = useState<Report | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [currentUser, setCurrentUser] = useState<UserType | null>(null)
  const [newReport, setNewReport] = useState<Omit<Report, "id" | "created_at" | "updated_at">>({
    title: "",
    content: "",
    report_type: "field",
    operation_id: undefined,
    author_id: "",
  })
  const { toast } = useToast()

  // Учитавање података
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [reportsData, operationsData, usersData] = await Promise.all([getReports(), getOperations(), getUsers()])

        // Филтрирамо само теренске извештаје
        const fieldReports = reportsData.filter((report) => report.report_type === "field")

        setReports(fieldReports)
        setOperations(operationsData)
        setUsers(usersData)

        // Ако је корисник пријављен, постави га као аутора
        const response = await fetch("/api/auth/session")
        if (response.ok) {
          const data = await response.json()
          if (data.user) {
            const user = usersData.find((u) => u.id === data.user.id)
            setCurrentUser(user || null)
            setNewReport((prev) => ({ ...prev, author_id: data.user.id }))
          }
        }
      } catch (error) {
        console.error("Грешка при учитавању података:", error)
        toast({
          title: "Грешка",
          description: "Није моуће учитати податке",
          variant: "destructive",
        })
      }
    }

    fetchData()
  }, [toast])

  // Филтрирање извештаја
  const filteredReports = reports.filter(
    (report) =>
      report.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      report.content.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  // Додавање новог извештаја
  const handleAddReport = async () => {
    // Валидација
    if (!newReport.title || !newReport.content || !newReport.author_id) {
      toast({
        title: "Грешка",
        description: "Молимо попуните сва обавезна поља",
        variant: "destructive",
      })
      return
    }

    setIsLoading(true)

    try {
      // Припремамо податке за слање - уклањамо празне stringове
      const reportData = {
        ...newReport,
        operation_id: newReport.operation_id || undefined, // Конвертујемо празан string у undefined
      }

      const result = await createReport(reportData)

      if (result.success && result.report) {
        setReports([result.report, ...reports])
        setIsAddReportOpen(false)

        // Ресетовање forme
        setNewReport((prev) => ({
          title: "",
          content: "",
          report_type: "field",
          operation_id: undefined,
          author_id: prev.author_id, // Задржи тренутног корисника
        }))

        toast({
          title: "Успешно",
          description: `Теренски извештај "${result.report.title}" је успешно додат`,
        })
      } else {
        toast({
          title: "Грешка",
          description: result.message || "Дошло је до грешке при додавању извештаја",
          variant: "destructive",
        })
      }
    } catch (error: any) {
      console.error("Грешка при додавању извештаја:", error)
      toast({
        title: "Грешка",
        description: error.message || "Дошло је до грешке при додавању извештаја",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  // Брисање извештаја
  const handleDeleteReport = async (id: string) => {
    try {
      const result = await deleteReport(id)

      if (result.success) {
        setReports(reports.filter((report) => report.id !== id))

        toast({
          title: "Успешно",
          description: "Извештај је успешно обрисан",
        })
      } else {
        toast({
          title: "Грешка",
          description: result.message || "Дошло је до грешке при брисању извештаја",
          variant: "destructive",
        })
      }
    } catch (error: any) {
      console.error("Грешка при брисању извештаја:", error)
      toast({
        title: "Грешка",
        description: error.message || "Дошло је до грешке при брисању извештаја",
        variant: "destructive",
      })
    }
  }

  // Отварање прегледа извештаја
  const handleViewReport = (report: Report) => {
    setSelectedReport(report)
    setIsViewReportOpen(true)
  }

  // Отварање штампе извештаја
  const handlePrintReport = (report: Report) => {
    setSelectedReport(report)
    setIsPrintReportOpen(true)
  }

  // Штампање извештаја
  const handlePrint = () => {
    const printContent = document.getElementById("print-content")
    if (printContent) {
      const printWindow = window.open("", "_blank")
      if (printWindow) {
        printWindow.document.write(`
          <!DOCTYPE html>
          <html>
            <head>
              <title>Теренски извештај</title>
              <style>
                @page {
                  size: A4;
                  margin: 2cm;
                }
                body {
                  font-family: 'Times New Roman', serif;
                  line-height: 1.6;
                  color: #000;
                  margin: 0;
                  padding: 0;
                }
                .print-container {
                  max-width: 100%;
                  margin: 0 auto;
                }
                .header {
                  text-align: center;
                  margin-bottom: 30px;
                }
                .header img {
                  width: 60px;
                  height: 60px;
                  margin-bottom: 15px;
                }
                .header h1 {
                  font-size: 16px;
                  font-weight: bold;
                  margin: 5px 0;
                  text-transform: uppercase;
                }
                .header h2 {
                  font-size: 14px;
                  font-weight: bold;
                  margin: 5px 0;
                  text-transform: uppercase;
                }
                .header h3 {
                  font-size: 12px;
                  font-weight: normal;
                  margin: 5px 0;
                }
                .report-title {
                  font-size: 16px;
                  font-weight: bold;
                  text-align: center;
                  margin: 30px 0 20px 0;
                  text-transform: uppercase;
                  border-bottom: 2px solid #000;
                  padding-bottom: 10px;
                }
                .report-subtitle {
                  font-size: 14px;
                  font-weight: bold;
                  text-align: center;
                  margin: 20px 0;
                }
                .info-grid {
                  display: grid;
                  grid-template-columns: 1fr 1fr;
                  gap: 30px;
                  margin: 20px 0;
                }
                .info-item {
                  margin-bottom: 15px;
                }
                .info-label {
                  font-size: 12px;
                  font-weight: bold;
                  margin-bottom: 5px;
                }
                .info-value {
                  font-size: 12px;
                }
                .content-section {
                  margin: 30px 0;
                }
                .content-label {
                  font-size: 12px;
                  font-weight: bold;
                  margin-bottom: 10px;
                }
                .content-text {
                  font-size: 12px;
                  text-align: justify;
                  line-height: 1.8;
                  white-space: pre-line;
                }
                .signature-section {
                  margin-top: 60px;
                  display: flex;
                  justify-content: flex-end;
                }
                .signature {
                  text-align: center;
                  min-width: 200px;
                }
                .signature-line {
                  border-bottom: 2px solid #000;
                  width: 160px;
                  margin: 0 auto 10px auto;
                }
                .signature-label {
                  font-size: 12px;
                  font-weight: bold;
                  margin-bottom: 5px;
                }
                .signature-name {
                  font-size: 12px;
                  font-weight: normal;
                }
                .footer {
                  text-align: center;
                  font-size: 10px;
                  color: #666;
                  margin-top: 40px;
                  border-top: 1px solid #ccc;
                  padding-top: 15px;
                }
              </style>
            </head>
            <body>
              ${printContent.innerHTML}
            </body>
          </html>
        `)
        printWindow.document.close()
        printWindow.focus()
        setTimeout(() => {
          printWindow.print()
          printWindow.close()
        }, 250)
      }
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8 space-y-8">
        <div className="bg-gradient-to-r from-teal-600 to-teal-700 text-white rounded-lg shadow-lg p-6 screen-only">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button
                variant="ghost"
                onClick={() => router.push("/dashboard")}
                className="text-white hover:bg-white/10 mr-4"
              >
                <Home className="mr-2 h-4 w-4" />
                Назад на контролну таблу
              </Button>
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center shadow-md border-2 border-white/30">
                <img src="/images/rbo-grb-final.png" alt="РБО Грб" className="w-12 h-12 print-color" />
              </div>
              <div>
                <h1 className="text-3xl font-bold tracking-tight">Теренски извештаји</h1>
                <p className="text-teal-100 text-lg">Преглед свих теренских извештаја са безбедносних операција</p>
              </div>
            </div>
            <Dialog open={isAddReportOpen} onOpenChange={setIsAddReportOpen}>
              <DialogTrigger asChild>
                <Button className="bg-white text-teal-700 hover:bg-teal-50 shadow-lg font-semibold">
                  <Plus className="mr-2 h-4 w-4" />
                  Нови извештај
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[700px] bg-[#0f172a] border-white/[0.08]">
                <DialogHeader>
                  <DialogTitle className="text-xl font-bold text-gray-100 flex items-center">
                    <FileText className="mr-2 h-5 w-5 text-blue-400" />
                    Додај нови теренски извештај
                  </DialogTitle>
                  <DialogDescription className="text-gray-400">
                    Унесите податке за нови теренски извештај са операција
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-6 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="title" className="text-sm font-medium text-gray-300">
                      Наслов извештаја *
                    </Label>
                    <Input
                      id="title"
                      value={newReport.title}
                      onChange={(e) => setNewReport({ ...newReport, title: e.target.value })}
                      placeholder="Наслов теренског извештаја"
                      className="bg-[#020617] border-white/[0.08] text-gray-100"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="content" className="text-sm font-medium text-gray-300">
                      Садржај извештаја *
                    </Label>
                    <Textarea
                      id="content"
                      value={newReport.content}
                      onChange={(e) => setNewReport({ ...newReport, content: e.target.value })}
                      placeholder="Детаљан опис теренских активности, запажања и препорука..."
                      rows={8}
                      className="bg-[#020617] border-white/[0.08] text-gray-100"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="operation_id" className="text-sm font-medium text-gray-300">
                        Повезана операција
                      </Label>
                      <Select
                        value={newReport.operation_id || "none"}
                        onValueChange={(value) =>
                          setNewReport({ ...newReport, operation_id: value === "none" ? undefined : value })
                        }
                      >
                        <SelectTrigger className="bg-[#020617] border-white/[0.08] text-gray-100">
                          <SelectValue placeholder="Изаберите операцију" />
                        </SelectTrigger>
                        <SelectContent className="bg-[#0f172a] border-white/[0.08]">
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
                      <Label htmlFor="author_id" className="text-sm font-medium text-gray-300">
                        Аутор извештаја *
                      </Label>
                      <Select
                        value={newReport.author_id}
                        onValueChange={(value) => setNewReport({ ...newReport, author_id: value })}
                      >
                        <SelectTrigger className="bg-[#020617] border-white/[0.08] text-gray-100">
                          <SelectValue placeholder="Изаберите аутора" />
                        </SelectTrigger>
                        <SelectContent className="bg-[#0f172a] border-white/[0.08]">
                          {users.map((user) => (
                            <SelectItem key={user.id} value={user.id}>
                              {user.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
                <DialogFooter>
                  <Button
                    variant="outline"
                    onClick={() => setIsAddReportOpen(false)}
                    disabled={isLoading}
                    className="border-white/[0.08] text-gray-300"
                  >
                    Откажи
                  </Button>
                  <Button
                    onClick={handleAddReport}
                    disabled={isLoading}
                    className="bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    {isLoading ? "Сачекајте..." : "Сачувај извештај"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 screen-only">
          <Card className="bg-[#0f172a] border-white/[0.08] text-white shadow-xl">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm font-medium">Укупно извештаја</p>
                  <p className="text-3xl font-bold text-gray-100">{reports.length}</p>
                </div>
                <FileText className="h-8 w-8 text-blue-400" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-[#0f172a] border-white/[0.08] text-white shadow-xl">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm font-medium">Данашњи извештаји</p>
                  <p className="text-3xl font-bold text-gray-100">
                    {
                      reports.filter(
                        (r) => r.created_at && new Date(r.created_at).toDateString() === new Date().toDateString(),
                      ).length
                    }
                  </p>
                </div>
                <Calendar className="h-8 w-8 text-green-400" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-[#0f172a] border-white/[0.08] text-white shadow-xl">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm font-medium">Активни аутори</p>
                  <p className="text-3xl font-bold text-gray-100">{new Set(reports.map((r) => r.author_id)).size}</p>
                </div>
                <User className="h-8 w-8 text-amber-400" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-[#0f172a] border-white/[0.08] text-white shadow-xl">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm font-medium">Повезане операције</p>
                  <p className="text-3xl font-bold text-gray-100">
                    {new Set(reports.filter((r) => r.operation_id).map((r) => r.operation_id)).size}
                  </p>
                </div>
                <Shield className="h-8 w-8 text-red-400" />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="flex w-full max-w-md items-center space-x-2 screen-only">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-500" />
            <Input
              placeholder="Претражи извештаје..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 bg-[#0f172a] border-white/[0.08] text-gray-100"
            />
          </div>
        </div>

        {/* Табела извештаја */}
        <Card className="shadow-2xl border-0 bg-white">
          <CardHeader className="bg-gradient-to-r from-red-600 to-red-700 text-white">
            <CardTitle className="flex items-center text-xl">
              <FileText className="mr-2 h-6 w-6" />
              Теренски извештаји
            </CardTitle>
            <CardDescription className="text-red-100">
              Преглед свих теренских извештаја са безбедносних операција
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-gray-50">
                    <TableHead className="font-semibold text-gray-700">Наслов</TableHead>
                    <TableHead className="font-semibold text-gray-700">Операција</TableHead>
                    <TableHead className="font-semibold text-gray-700">Аутор</TableHead>
                    <TableHead className="font-semibold text-gray-700">Датум</TableHead>
                    <TableHead className="text-right font-semibold text-gray-700">Акције</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredReports.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-12 text-gray-500">
                        <FileText className="mx-auto h-12 w-12 text-gray-300 mb-4" />
                        <p className="text-lg font-medium">Нема пронађених теренских извештаја</p>
                        <p className="text-sm">Додајте нови извештај да бисте почели</p>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredReports.map((report) => (
                      <TableRow key={report.id} className="hover:bg-red-50 transition-colors">
                        <TableCell className="font-medium">{report.title}</TableCell>
                        <TableCell>
                          {report.operation_id ? (
                            <Badge className="bg-blue-100 text-blue-800 border-blue-200">
                              {operations.find((op) => op.id === report.operation_id)?.name || "-"}
                            </Badge>
                          ) : (
                            <span className="text-gray-400 text-sm">Није повезано</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center">
                            <User className="h-4 w-4 text-gray-400 mr-2" />
                            {users.find((user) => user.id === report.author_id)?.name || "-"}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center">
                            <Calendar className="h-4 w-4 text-gray-400 mr-2" />
                            {report.created_at ? new Date(report.created_at).toLocaleDateString("sr-RS") : "-"}
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end space-x-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="hover:bg-blue-100 hover:text-blue-700"
                              onClick={() => handleViewReport(report)}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="hover:bg-green-100 hover:text-green-700"
                              onClick={() => handlePrintReport(report)}
                            >
                              <Printer className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="text-red-500 hover:text-red-600 hover:bg-red-50"
                              onClick={() => handleDeleteReport(report.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Дијалог за преглед извештаја */}
        <Dialog open={isViewReportOpen} onOpenChange={setIsViewReportOpen}>
          <DialogContent className="max-w-3xl">
            <DialogHeader>
              <DialogTitle>Преглед теренског извештаја</DialogTitle>
              <DialogDescription>Детаљан приказ извештаја</DialogDescription>
            </DialogHeader>

            {selectedReport && (
              <div className="p-6 space-y-6 border rounded-lg bg-white text-black shadow-md">
                <div className="text-center">
                  <h2 className="text-xl font-bold mb-1">Министарство одбране Републике Србије</h2>
                  <h3 className="text-lg">Ресор за безбедносне операције</h3>
                </div>

                <div className="text-2xl font-semibold text-center underline">{selectedReport.title}</div>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="font-bold">Датум:</span>{" "}
                    {selectedReport.created_at ? new Date(selectedReport.created_at).toLocaleDateString("sr-RS") : "-"}
                  </div>
                  <div>
                    <span className="font-bold">Операција:</span>{" "}
                    {selectedReport.operation_id
                      ? operations.find((op) => op.id === selectedReport.operation_id)?.name || "-"
                      : "Није повезано"}
                  </div>
                  <div>
                    <span className="font-bold">Аутор:</span>{" "}
                    {users.find((u) => u.id === selectedReport.author_id)?.name || "-"}
                  </div>
                </div>

                <div>
                  <div className="font-bold mb-2">Садржај извештаја:</div>
                  <div className="whitespace-pre-wrap leading-relaxed">{selectedReport.content}</div>
                </div>

                <div className="mt-12 flex justify-end">
                  <div className="text-center">
                    <div className="border-t border-black w-48 mx-auto mb-2"></div>
                    <div className="font-bold">Службеник</div>
                    <div>{users.find((u) => u.id === selectedReport.author_id)?.name || "-"}</div>
                  </div>
                </div>

                <div className="text-xs text-gray-500 text-center mt-8">
                  Овај извештај је генерисан системом РБО • {new Date().toLocaleDateString("sr-RS")}
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Дијалог за штампање извештаја */}
        <Dialog open={isPrintReportOpen} onOpenChange={setIsPrintReportOpen}>
          <DialogContent className="sm:max-w-[900px] max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-xl font-bold text-gray-900 flex items-center">
                <Printer className="mr-2 h-5 w-5 text-red-600" />
                Штампање теренског извештаја
              </DialogTitle>
            </DialogHeader>
            {selectedReport && (
              <div id="print-content" className="print-container">
                <div className="header text-center mb-6">
                  <img
                    src="/images/design-mode/1815px-Grb_Ministarstva_odbrane_Srbije.svg%281%29(1).png"
                    alt="Грб Министарства одбране"
                    className="mx-auto mb-4 h-20"
                  />
                  <h1 className="text-lg font-bold">РЕПУБЛИКА СРБИЈА</h1>
                  <h2 className="text-base font-semibold">МИНИСТАРСТВО ОДБРАНЕ</h2>
                  <h3 className="text-sm">Ресор за безбедносне операције</h3>
                </div>

                <div className="report-title text-2xl font-bold text-center underline mb-2">ТЕРЕНСКИ ИЗВЕШТАЈ</div>

                <div className="report-subtitle text-lg text-center mb-8">{selectedReport.title}</div>

                <div className="info-grid grid grid-cols-2 gap-6 mb-8">
                  <div className="info-item">
                    <div className="info-label font-bold">Датум извештаја:</div>
                    <div className="info-value">
                      {selectedReport.created_at
                        ? new Date(selectedReport.created_at).toLocaleDateString("sr-RS")
                        : "-"}
                    </div>
                  </div>
                  <div className="info-item">
                    <div className="info-label font-bold">Повезана операција:</div>
                    <div className="info-value">
                      {selectedReport.operation_id
                        ? operations.find((op) => op.id === selectedReport.operation_id)?.name || "-"
                        : "Није повезано са операцијом"}
                    </div>
                  </div>
                  <div className="info-item col-span-2">
                    <div className="info-label font-bold">Аутор извештаја:</div>
                    <div className="info-value">
                      {users.find((user) => user.id === selectedReport.author_id)?.name || "-"}
                    </div>
                  </div>
                </div>

                <div className="content-section mb-12">
                  <div className="content-label font-bold mb-2">Садржај извештаја:</div>
                  <div className="content-text whitespace-pre-wrap leading-relaxed">{selectedReport.content}</div>
                </div>

                <div className="signature-section mt-16 flex justify-end">
                  <div className="signature text-center">
                    <div className="signature-line border-t border-black w-48 mx-auto mb-2"></div>
                    <div className="signature-label font-bold">Службеник</div>
                    <div className="signature-name">
                      {users.find((user) => user.id === selectedReport.author_id)?.name || "-"}
                    </div>
                  </div>
                </div>

                <div className="footer text-xs text-gray-500 text-center mt-12">
                  <p>Ресор за безбедносне операције • Министарство одбране Републике Србије</p>
                  <p>{new Date().toLocaleDateString("sr-RS")}</p>
                </div>
              </div>
            )}
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsPrintReportOpen(false)}>
                Затвори
              </Button>
              <Button onClick={handlePrint} className="bg-red-600 hover:bg-red-700">
                <Printer className="mr-2 h-4 w-4" />
                Штампај
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  )
}
