"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import {
  GraduationCap,
  Award,
  BookOpen,
  Clock,
  Calendar,
  Target,
  Building2,
  Shield,
  Users,
  TrendingUp,
  ChevronRight,
  Download,
  CheckCircle2,
  CircleDashed
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"

export default function TrainingPage() {
  const { toast } = useToast()
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const response = await fetch("/api/auth/session")
        if (response.ok) {
          const data = await response.json()
          if (data.user) setUser(data.user)
        }
      } catch (error) {
        console.error("Грешка:", error)
      } finally {
        setLoading(false)
      }
    }
    fetchUserData()
  }, [])

  const courses = [
    { id: 1, title: "Основна обука за теренске операције", description: "Основни курс за нове оперативце на терену", progress: 100, completed: true, duration: "2 недеље", startDate: "01.03.2025.", endDate: "15.03.2025.", instructor: "Марко Петровић", category: "Основна обука" },
    { id: 2, title: "Напредне технике надзора", description: "Курс за усавршавање техника надзора и праћења", progress: 75, completed: false, duration: "3 недеље", startDate: "01.04.2025.", endDate: "22.04.2025.", instructor: "Јована Николић", category: "Специјализована обука" },
    { id: 3, title: "Тактичка комуникација", description: "Курс за унапређење комуникационих вештина на терену", progress: 50, completed: false, duration: "1 недеља", startDate: "01.05.2025.", endDate: "08.05.2025.", instructor: "Стефан Јовановић", category: "Комуникације" },
    { id: 4, title: "Анализа безбедносних претњи", description: "Курс за идентификацију и анализу безбедносних претњи", progress: 0, completed: false, duration: "4 недеље", startDate: "01.06.2025.", endDate: "29.06.2025.", instructor: "Ана Марковић", category: "Аналитика" },
  ]

  const certificates = [
    { id: 1, title: "Сертификат за основну обуку", issueDate: "15.03.2025.", expiryDate: "15.03.2027.", issuer: "Ресор за безбедносне операције", level: "Основни ниво" },
    { id: 2, title: "Сертификат за руковање специјалном опремом", issueDate: "10.01.2025.", expiryDate: "10.01.2026.", issuer: "Центар за специјалну обуку", level: "Напредни ниво" },
  ]

  const skills = [
    { name: "Теренске операције", level: 85, category: "Оперативне" },
    { name: "Тактичка комуникација", level: 70, category: "Комуникације" },
    { name: "Безбедносне процедуре", level: 95, category: "Безбедност" },
  ]

  const stats = {
    total: courses.length,
    completed: courses.filter(c => c.completed).length,
    inProgress: courses.filter(c => !c.completed && c.progress > 0).length,
    avg: Math.round(courses.reduce((sum, c) => sum + c.progress, 0) / courses.length)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f8fafc]">
        <div className="flex flex-col items-center gap-4">
          <div className="relative">
            <GraduationCap className="h-12 w-12 text-blue-600 animate-bounce" />
            <div className="absolute inset-0 h-12 w-12 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin"></div>
          </div>
          <p className="text-slate-500 font-medium animate-pulse">Учитавање наставног плана...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] pb-12">
      {/* Top Banner & Header */}
      <div className="bg-white border-b border-slate-200 mb-8">
        <div className="container mx-auto px-6 py-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-center gap-5">
              <div className="h-16 w-16 bg-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-200 rotate-3 hover:rotate-0 transition-transform duration-300">
                <GraduationCap className="h-9 w-9 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Обука и развој</h1>
                <div className="flex items-center gap-3 mt-1 text-slate-500">
                  <span className="flex items-center gap-1.5 text-sm font-medium">
                    <Building2 className="h-4 w-4" /> МО • Ресор за безбедносне операције
                  </span>
                  <span className="h-1 w-1 bg-slate-300 rounded-full"></span>
                  <Badge variant="secondary" className="bg-blue-50 text-blue-700 hover:bg-blue-100 border-none">
                    <Shield className="h-3 w-3 mr-1" /> Акредитовано
                  </Badge>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" className="hidden sm:flex border-slate-200">
                <Download className="h-4 w-4 mr-2" /> Извештај
              </Button>
              <Button className="bg-blue-600 hover:bg-blue-700 shadow-md shadow-blue-100">
                Закажи испит
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6">
        {/* Quick Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { label: "Укупно курсева", val: stats.total, icon: BookOpen, color: "text-blue-600", bg: "bg-blue-50" },
            { label: "Завршено", val: stats.completed, icon: CheckCircle2, color: "text-emerald-600", bg: "bg-emerald-50" },
            { label: "У току", val: stats.inProgress, icon: CircleDashed, color: "text-amber-600", bg: "bg-amber-50" },
            { label: "Укупан прогрес", val: `${stats.avg}%`, icon: TrendingUp, color: "text-indigo-600", bg: "bg-indigo-50" },
          ].map((stat, i) => (
            <Card key={i} className="border-none shadow-sm overflow-hidden group hover:shadow-md transition-shadow">
              <CardContent className="p-0">
                <div className="flex items-center p-5">
                  <div className={`p-3 rounded-xl ${stat.bg} ${stat.color} mr-4 group-hover:scale-110 transition-transform`}>
                    <stat.icon className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-500">{stat.label}</p>
                    <p className="text-2xl font-bold text-slate-900">{stat.val}</p>
                  </div>
                </div>
                <div className={`h-1 w-full ${stat.bg} opacity-50`}>
                    <div className={`h-full ${stat.color.replace('text', 'bg')} transition-all duration-1000`} style={{ width: typeof stat.val === 'string' ? stat.val : '100%' }}></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Main Content Area */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column: Courses */}
          <div className="lg:col-span-2 space-y-6">
            <Tabs defaultValue="courses" className="w-full">
              <div className="flex items-center justify-between mb-6">
                <TabsList className="bg-slate-100/80 p-1 rounded-xl">
                  <TabsTrigger value="courses" className="rounded-lg px-6 data-[state=active]:bg-white data-[state=active]:shadow-sm">Курсеви</TabsTrigger>
                  <TabsTrigger value="certificates" className="rounded-lg px-6 data-[state=active]:bg-white data-[state=active]:shadow-sm">Сертификати</TabsTrigger>
                </TabsList>
              </div>

              <TabsContent value="courses" className="space-y-4 focus-visible:outline-none">
                {courses.map((course) => (
                  <Card key={course.id} className="group border-slate-200/60 hover:border-blue-200 transition-all duration-300 overflow-hidden">
                    <CardContent className="p-0">
                      <div className="flex flex-col md:flex-row">
                        <div className={`w-2 ${course.completed ? 'bg-emerald-500' : 'bg-blue-500'}`}></div>
                        <div className="flex-1 p-6">
                          <div className="flex justify-between items-start mb-2">
                            <div>
                              <div className="flex items-center gap-2 mb-1">
                                <Badge variant="outline" className="text-[10px] uppercase tracking-wider font-bold border-slate-200 text-slate-500">
                                  {course.category}
                                </Badge>
                                {course.completed && (
                                  <Badge className="bg-emerald-50 text-emerald-700 border-none text-[10px]">
                                    <Award className="h-3 w-3 mr-1" /> СЕРТИФИКОВАНО
                                  </Badge>
                                )}
                              </div>
                              <h3 className="text-lg font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                                {course.title}
                              </h3>
                            </div>
                            <div className="text-right hidden sm:block">
                                <p className="text-sm font-bold text-slate-900">{course.progress}%</p>
                                <p className="text-[10px] text-slate-400 font-medium uppercase tracking-tighter">Напредак</p>
                            </div>
                          </div>

                          <p className="text-sm text-slate-500 mb-6 line-clamp-2">{course.description}</p>
                          
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                            <div className="flex items-center gap-2">
                              <Clock className="h-4 w-4 text-slate-400" />
                              <span className="text-xs font-medium text-slate-600">{course.duration}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Users className="h-4 w-4 text-slate-400" />
                              <span className="text-xs font-medium text-slate-600 truncate">{course.instructor}</span>
                            </div>
                            <div className="flex items-center gap-2 col-span-2">
                              <Calendar className="h-4 w-4 text-slate-400" />
                              <span className="text-xs font-medium text-slate-600">{course.startDate} - {course.endDate}</span>
                            </div>
                          </div>

                          <div className="flex items-center gap-4">
                            <Progress value={course.progress} className="h-2 flex-1 bg-slate-100" />
                            <Button 
                                variant={course.completed ? "outline" : "default"} 
                                size="sm" 
                                className={course.completed ? "border-slate-200" : "bg-blue-600 hover:bg-blue-700"}
                            >
                              {course.completed ? "Материјали" : "Настави курс"}
                              <ChevronRight className="h-4 w-4 ml-1" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </TabsContent>

              <TabsContent value="certificates" className="grid grid-cols-1 sm:grid-cols-2 gap-4 focus-visible:outline-none">
                {certificates.map((cert) => (
                  <Card key={cert.id} className="border-slate-200 hover:shadow-md transition-shadow">
                    <CardHeader className="pb-3">
                      <Award className="h-10 w-10 text-amber-500 mb-2" />
                      <CardTitle className="text-md">{cert.title}</CardTitle>
                      <CardDescription>{cert.issuer}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center justify-between mt-4">
                        <Badge variant="secondary" className="bg-slate-100 text-slate-600">{cert.level}</Badge>
                        <Button variant="ghost" size="sm" className="text-blue-600 hover:text-blue-700 hover:bg-blue-50">
                          <Download className="h-4 w-4 mr-2" /> PDF
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </TabsContent>
            </Tabs>
          </div>

          {/* Right Column: Skills & Info */}
          <div className="space-y-6">
            <Card className="border-none shadow-sm bg-slate-900 text-white overflow-hidden relative">
              <div className="absolute top-0 right-0 p-4 opacity-10">
                <Target className="h-24 w-24" />
              </div>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5 text-blue-400" /> Вештине
                </CardTitle>
                <CardDescription className="text-slate-400">Профил оперативних способности</CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                {skills.map((skill, i) => (
                  <div key={i} className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="font-medium text-slate-200">{skill.name}</span>
                      <span className="text-blue-400">{skill.level}%</span>
                    </div>
                    <Progress value={skill.level} className="h-1.5 bg-slate-800" />
                  </div>
                ))}
                <Button className="w-full mt-4 bg-white/10 hover:bg-white/20 border-none text-white transition-colors">
                  Детаљна аналитика
                </Button>
              </CardContent>
            </Card>

            <Card className="border-slate-200 shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Clock className="h-5 w-5 text-blue-600" /> Рокови
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start gap-3 p-3 rounded-lg bg-amber-50 border border-amber-100">
                    <div className="h-2 w-2 mt-1.5 rounded-full bg-amber-500 shrink-0"></div>
                    <div>
                        <p className="text-xs font-bold text-amber-900">Напредна техника надзора</p>
                        <p className="text-[11px] text-amber-700">Истиче за 10 дана</p>
                    </div>
                </div>
                <div className="flex items-start gap-3 p-3 rounded-lg bg-blue-50 border border-blue-100">
                    <div className="h-2 w-2 mt-1.5 rounded-full bg-blue-500 shrink-0"></div>
                    <div>
                        <p className="text-xs font-bold text-blue-900">Периодични преглед</p>
                        <p className="text-[11px] text-blue-700">Заказано за 22.04.</p>
                    </div>
                </div>
              </CardContent>
            </Card>
          </div>
          
        </div>
      </div>
    </div>
  )
}
