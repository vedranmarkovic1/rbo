"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Search,
  Eye,
  Trash2,
  FileText,
  Calendar,
  User,
  Building2,
  Shield,
  Printer,
  Home,
  TrendingUp,
} from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useToast } from "@/hooks/use-toast"
import type { Report, Operation, User as UserType } from "@/types"
import { getReports, createReport, deleteReport } from "@/lib/reports-service"
import { getOperations } from "@/lib/operations-service"
import { getUsers } from "@/lib/users-service"
import { useRouter } from "next/navigation"
import { Badge } from "@/components/ui/badge"

export default function ReportsPage() {
  const [reports, setReports] = useState<Report[]>([])
  const [operations, setOperations] = useState<Operation[]>([])
  const [users, setUsers] = useState<UserType[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [isAddReportOpen, setIsAddReportOpen] = useState(false)
  const [isViewReportOpen, setIsViewReportOpen] = useState(false)
  const [isPrintReportOpen, setIsPrintReportOpen] = useState(false)
  const [selectedReport, setSelectedReport] = useState<Report | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [newReport, setNewReport] = useState<Omit<Report, "id" | "created_at" | "updated_at">>({
    title: "",
    content: "",
    report_type: "daily",
    operation_id: undefined,
    author_id: "",
  })
  const { toast } = useToast()
  const router = useRouter()

  // Учитавање података
  useEffect(() => {
    const fetchData = async () => {
      const [reportsData, operationsData, usersData] = await Promise.all([getReports(), getOperations(), getUsers()])

      setReports(reportsData)
      setOperations(operationsData)
      setUsers(usersData)

      // Ако је корисник пријављен, постави га као аутора
      const response = await fetch("/api/auth/session")
      if (response.ok) {
        const data = await response.json()
        if (data.user) {
          setNewReport((prev) => ({ ...prev, author_id: data.user.id }))
        }
      }
    }

    fetchData()
  }, [])

  // Филтрирање извештаја
  const filteredReports = reports.filter(
    (report) =>
      report.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      report.content.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  // Статистике
  const reportStats = {
    total: reports.length,
    daily: reports.filter((r) => r.report_type === "daily").length,
    field: reports.filter((r) => r.report_type === "field").length,
    incident: reports.filter((r) => r.report_type === "incident").length,
    thisWeek: reports.filter((r) => new Date(r.created_at) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)).length,
  }

  // Додавање новог извештаја
  const handleAddReport = async () => {
    if (!newReport.title || !newReport.content || !newReport.report_type || !newReport.author_id) {
      toast({
        title: "Грешка",
        description: "Молимо попуните сва обавезна поља",
        variant: "destructive",
      })
      return
    }

    setIsLoading(true)

    try {
      const result = await createReport({
        ...newReport,
        operation_id: newReport.operation_id || undefined,
      })

      if (result.success) {
        setReports([result.report!, ...reports])
        setIsAddReportOpen(false)

        setNewReport((prev) => ({
          ...prev,
          title: "",
          content: "",
          report_type: "daily",
          operation_id: undefined,
        }))

        toast({
          title: "Успешно",
          description: `Извештај "${newReport.title}" је успешно додат`,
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
          description: result.message,
          variant: "destructive",
        })
      }
    } catch (error: any) {
      toast({
        title: "Грешка",
        description: error.message || "Дошло је до грешке при брисању извештаја",
        variant: "destructive",
      })
    }
  }

  // Преглед детаља извештаја
  const handleViewReport = (report: Report) => {
    setSelectedReport(report)
    setIsViewReportOpen(true)
  }

  // Штампање извештаја
  const handlePrintReport = (report: Report) => {
    setSelectedReport(report)
    setIsPrintReportOpen(true)
  }

  // Функција за штампање
  const printReport = async () => {
    if (!selectedReport) return

    const author = users.find((user) => user.id === selectedReport.author_id)
    const operation = selectedReport.operation_id
      ? operations.find((op) => op.id === selectedReport.operation_id)
      : null

    const getReportTypeText = (type: string) => {
      switch (type) {
        case "daily":
          return "ДНЕВНИ ИЗВЕШТАЈ"
        case "weekly":
          return "НЕДЕЉНИ ИЗВЕШТАЈ"
        case "monthly":
          return "МЕСЕЧНИ ИЗВЕШТАЈ"
        case "field":
          return "ТЕРЕНСКИ ИЗВЕШТАЈ"
        case "incident":
          return "ИЗВЕШТАЈ О ИНЦИДЕНТУ"
        case "analysis":
          return "АНАЛИТИЧКИ ИЗВЕШТАЈ"
        default:
          return "СЛУЖБЕНИ ИЗВЕШТАЈ"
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
        <title>${getReportTypeText(selectedReport.report_type)}</title>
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
          
          .report-title {
            font-size: 16px;
            font-weight: bold;
            text-transform: uppercase;
            text-decoration: underline;
            margin-bottom: 10px;
          }
          
          .report-subtitle {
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
          <div class="report-title">${getReportTypeText(selectedReport.report_type)}</div>
          <div class="report-subtitle">${selectedReport.title}</div>
        </div>

        <div class="info-section">
          <div class="info-item">
            <div class="info-label">Датум креирања:</div>
            <div class="info-value">${selectedReport.created_at ? new Date(selectedReport.created_at).toLocaleDateString("sr-RS") : "-"}</div>
          </div>
          <div class="info-item">
            <div class="info-label">Повезана операција:</div>
            <div class="info-value">${operation ? `${operation.code} - ${operation.name}` : "Није повезано са операцијом"}</div>
          </div>
          <div class="info-item">
            <div class="info-label">Аутор извештаја:</div>
            <div class="info-value">${author ? author.name : "Непознат"}</div>
          </div>
          <div class="info-item">
            <div class="info-label">Тип извештаја:</div>
            <div class="info-value">${getReportTypeText(selectedReport.report_type)}</div>
          </div>
        </div>

        <div class="content-section">
          <div class="content-title">Садржај извештаја</div>
          <div class="content-text">${selectedReport.content.replace(/\n/g, '</div><div class="content-text">')}</div>
        </div>

        <div class="signature-section">
          <div class="signature-box">
            <div class="signature-line"></div>
            <div class="signature-text">Службеник</div>
            <div class="signature-text">${author ? author.name : ""}</div>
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

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto p-6 space-y-8">
        {/* Header Section */}
        <div className="bg-white p-6 rounded-2xl shadow-xl border border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="h-16 w-16 bg-gradient-to-r from-blue-600 to-blue-800 rounded-xl flex items-center justify-center shadow-lg">
                <FileText className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className="text-4xl font-bold tracking-tight text-gray-900">Службени извештаји</h1>
                <p className="text-lg text-gray-600 flex items-center mt-2">
                  <Building2 className="h-5 w-5 mr-2 text-blue-600" />
                  Ресор за безбедносне операције • Министарство одбране
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <Button
                variant="outline"
                onClick={() => router.push("/dashboard")}
                className="bg-white hover:bg-gray-50 border-gray-300 text-gray-700 shadow-sm"
              >
                <Home className="h-4 w-4 mr-2" />
                Назад на контролну таблу
              </Button>
              <Badge className="bg-blue-50 text-blue-700 border border-blue-200 px-4 py-2 shadow-sm">
                <Shield className="h-4 w-4 mr-2" />
                Класификовано
              </Badge>
            </div>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <Card className="bg-white border-gray-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Укупно извештаја</CardTitle>
              <div className="h-10 w-10 bg-gradient-to-r from-blue-500 to-blue-700 rounded-xl flex items-center justify-center shadow-lg">
                <FileText className="h-5 w-5 text-white" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold mb-1 text-gray-900">{reportStats.total}</div>
              <p className="text-xs text-gray-600">Сви типови извештаја</p>
            </CardContent>
          </Card>

          <Card className="bg-white border-gray-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Дневни извештаји</CardTitle>
              <div className="h-10 w-10 bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl flex items-center justify-center shadow-lg">
                <Calendar className="h-5 w-5 text-white" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold mb-1 text-gray-900">{reportStats.daily}</div>
              <p className="text-xs text-gray-600">Редовни извештаји</p>
            </CardContent>
          </Card>

          <Card className="bg-white border-gray-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Теренски извештаји</CardTitle>
              <div className="h-10 w-10 bg-gradient-to-r from-amber-500 to-orange-600 rounded-xl flex items-center justify-center shadow-lg">
                <Shield className="h-5 w-5 text-white" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold mb-1 text-gray-900">{reportStats.field}</div>
              <p className="text-xs text-gray-600">Теренски рад</p>
            </CardContent>
          </Card>

          <Card className="bg-white border-gray-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Ова недеља</CardTitle>
              <div className="h-10 w-10 bg-gradient-to-r from-purple-500 to-purple-700 rounded-xl flex items-center justify-center shadow-lg">
                <TrendingUp className="h-5 w-5 text-white" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold mb-1 text-gray-900">{reportStats.thisWeek}</div>
              <p className="text-xs text-gray-600">Последњих 7 дана</p>
            </CardContent>
          </Card>
        </div>

        {/* Filters Card */}
        <Card className="bg-white border-gray-200">
          <CardHeader className="pb-4 border-b border-gray-200">
            <CardTitle className="text-xl font-bold text-gray-900">Филтери и претрага</CardTitle>
            <CardDescription className="text-gray-600">Пронађите извештаје које тражите</CardDescription>
          </CardHeader>
          <CardContent className="p-6">
            <div className="flex w-full max-w-sm items-center space-x-2">
              <Input
                placeholder="Претражи извештаје..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full"
              />
              <Button type="submit" size="icon" variant="ghost">
                <Search className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Reports List Card */}
        <Card className="bg-white border-gray-200">
          <CardHeader className="pb-4 border-b border-gray-200">
            <CardTitle className="text-xl font-bold text-gray-900">Листа извештаја</CardTitle>
            <CardDescription className="text-gray-600">
              Приказано: {filteredReports.length} од {reports.length}
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-gray-100">
                  <TableRow className="border-b border-gray-200">
                    <TableHead className="font-semibold text-gray-900">Наслов</TableHead>
                    <TableHead className="font-semibold text-gray-900">Тип</TableHead>
                    <TableHead className="font-semibold text-gray-900">Операција</TableHead>
                    <TableHead className="font-semibold text-gray-900">Аутор</TableHead>
                    <TableHead className="font-semibold text-gray-900">Датум</TableHead>
                    <TableHead className="text-right font-semibold text-gray-900">Акције</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredReports.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8">
                        <div className="flex flex-col items-center space-y-3">
                          <FileText className="h-12 w-12 text-gray-300" />
                          <p className="text-gray-500 font-medium">Нема пронађених извештаја</p>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredReports.map((report, index) => (
                      <TableRow key={report.id} className={index % 2 === 0 ? "bg-gray-100" : "bg-white"}>
                        <TableCell className="font-medium text-gray-900">{report.title}</TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className={
                              report.report_type === "daily"
                                ? "bg-green-50 text-green-700 border-green-200"
                                : report.report_type === "field"
                                  ? "bg-blue-50 text-blue-700 border-blue-200"
                                  : report.report_type === "incident"
                                    ? "bg-red-50 text-red-700 border-red-200"
                                    : "bg-gray-50 text-gray-700 border-gray-200"
                            }
                          >
                            {report.report_type === "daily"
                              ? "Дневни"
                              : report.report_type === "weekly"
                                ? "Недељни"
                                : report.report_type === "monthly"
                                  ? "Месечни"
                                  : report.report_type === "field"
                                    ? "Теренски"
                                    : report.report_type === "incident"
                                      ? "Инцидент"
                                      : report.report_type === "analysis"
                                        ? "Аналитички"
                                        : report.report_type}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-gray-900">
                          {report.operation_id
                            ? operations.find((op) => op.id === report.operation_id)?.name || "-"
                            : "-"}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <User className="h-4 w-4 text-gray-400" />
                            <span className="text-gray-900">
                              {users.find((user) => user.id === report.author_id)?.name || "-"}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="text-gray-900">
                          {report.created_at ? new Date(report.created_at).toLocaleDateString("sr-RS") : "-"}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end space-x-2">
                            <Button variant="ghost" size="icon" onClick={() => handleViewReport(report)}>
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" onClick={() => handlePrintReport(report)}>
                              <Printer className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20"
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

        {/* View Report Dialog */}
        <Dialog open={isViewReportOpen} onOpenChange={setIsViewReportOpen}>
          <DialogContent className="sm:max-w-[800px] max-h-[80vh] overflow-y-auto bg-gray-900 text-white">
            <DialogHeader className="border-b pb-4 border-gray-700">
              <div className="flex items-center justify-center mb-4">
                <img src="/images/grb-ministarstva-odbrane.svg" alt="Грб Министарства одбране" className="w-16 h-16" />
              </div>
              <div className="text-center space-y-2">
                <div className="text-lg font-bold">РЕПУБЛИКА СРБИЈА</div>
                <div className="text-base font-semibold">МИНИСТАРСТВО ОДБРАНЕ</div>
                <div className="text-base font-semibold">Ресор за безбедносне операције</div>
              </div>
              <div className="text-center mt-6">
                <DialogTitle className="text-xl font-bold uppercase underline">
                  {selectedReport?.report_type === "daily"
                    ? "ДНЕВНИ ИЗВЕШТАЈ"
                    : selectedReport?.report_type === "weekly"
                      ? "НЕДЕЉНИ ИЗВЕШТАЈ"
                      : selectedReport?.report_type === "monthly"
                        ? "МЕСЕЧНИ ИЗВЕШТАЈ"
                        : selectedReport?.report_type === "field"
                          ? "ТЕРЕНСКИ ИЗВЕШТАЈ"
                          : selectedReport?.report_type === "incident"
                            ? "ИЗВЕШТАЈ О ИНЦИДЕНТУ"
                            : selectedReport?.report_type === "analysis"
                              ? "АНАЛИТИЧКИ ИЗВЕШТАЈ"
                              : "СЛУЖБЕНИ ИЗВЕШТАЈ"}
                </DialogTitle>
                <div className="text-lg font-semibold mt-2">{selectedReport?.title}</div>
              </div>
            </DialogHeader>

            {selectedReport && (
              <div className="space-y-6 py-4">
                <div className="grid grid-cols-2 gap-4 p-4 bg-gray-700 rounded-lg border border-gray-600">
                  <div>
                    <div className="text-sm font-semibold uppercase mb-1">Датум креирања:</div>
                    <div className="text-sm border-b border-gray-600 pb-1">
                      {selectedReport.created_at
                        ? new Date(selectedReport.created_at).toLocaleDateString("sr-RS")
                        : "-"}
                    </div>
                  </div>
                  <div>
                    <div className="text-sm font-semibold uppercase mb-1">Повезана операција:</div>
                    <div className="text-sm border-b border-gray-600 pb-1">
                      {selectedReport.operation_id
                        ? operations.find((op) => op.id === selectedReport.operation_id)?.name || "-"
                        : "Није повезано са операцијом"}
                    </div>
                  </div>
                  <div>
                    <div className="text-sm font-semibold uppercase mb-1">Аутор извештаја:</div>
                    <div className="text-sm border-b border-gray-600 pb-1">
                      {users.find((user) => user.id === selectedReport.author_id)?.name || "Непознат"}
                    </div>
                  </div>
                  <div>
                    <div className="text-sm font-semibold uppercase mb-1">Тип извештаја:</div>
                    <div className="text-sm border-b border-gray-600 pb-1">
                      {getReportTypeBadge(selectedReport.report_type)}
                    </div>
                  </div>
                </div>

                <div>
                  <div className="text-base font-semibold uppercase mb-3 border-b border-gray-600 pb-1">
                    Садржај извештаја
                  </div>
                  <div className="text-sm leading-relaxed text-justify">
                    {selectedReport.content.split("\n").map((paragraph, index) => (
                      <p key={index} className="mb-3 indent-6">
                        {paragraph}
                      </p>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end mt-12">
                  <div className="text-center min-w-[200px]">
                    <div className="border-b border-gray-600 mb-2 h-8"></div>
                    <div className="text-sm font-semibold">Службеник</div>
                    <div className="text-sm font-semibold">
                      {users.find((user) => user.id === selectedReport.author_id)?.name || ""}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Print Report Dialog */}
        <Dialog open={isPrintReportOpen} onOpenChange={setIsPrintReportOpen}>
          <DialogContent className="sm:max-w-[600px] bg-gray-900 text-white">
            <DialogHeader>
              <DialogTitle className="flex items-center space-x-2">
                <Printer className="h-5 w-5 text-blue-600" />
                <span>Штампање извештаја</span>
              </DialogTitle>
              <DialogDescription className="text-gray-400">Припремите извештај за штампање</DialogDescription>
            </DialogHeader>

            {selectedReport && (
              <div className="space-y-4 py-4">
                <div className="text-center p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <div className="text-lg font-semibold text-blue-900">{selectedReport.title}</div>
                  <div className="text-sm text-blue-700 mt-1">
                    {selectedReport.report_type === "daily"
                      ? "Дневни извештај"
                      : selectedReport.report_type === "weekly"
                        ? "Недељни извештај"
                        : selectedReport.report_type === "monthly"
                          ? "Месечни извештај"
                          : selectedReport.report_type === "field"
                            ? "Теренски извештај"
                            : selectedReport.report_type === "incident"
                              ? "Извештај о инциденту"
                              : selectedReport.report_type === "analysis"
                                ? "Аналитички извештај"
                                : "Службени извештај"}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="font-medium">Датум:</span>{" "}
                    {selectedReport.created_at ? new Date(selectedReport.created_at).toLocaleDateString("sr-RS") : "-"}
                  </div>
                  <div>
                    <span className="font-medium">Аутор:</span>{" "}
                    {users.find((user) => user.id === selectedReport.author_id)?.name || "Непознат"}
                  </div>
                </div>

                <div className="text-sm text-gray-400 bg-gray-700 p-3 rounded border border-gray-600">
                  <strong>Напомена:</strong> Извештај ће бити форматиран за А4 папир са службеним заглављем Министарства
                  одбране и потписом службеника.
                </div>
              </div>
            )}

            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setIsPrintReportOpen(false)}
                className="bg-gray-700 hover:bg-gray-600 text-white"
              >
                Откажи
              </Button>
              <Button onClick={printReport} className="bg-blue-600 hover:bg-blue-700 text-white">
                <Printer className="h-4 w-4 mr-2" />
                Штампај
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  )
}
