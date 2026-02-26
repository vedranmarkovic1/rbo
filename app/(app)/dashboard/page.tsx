"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Shield,
  FileText,
  UserCheck,
  Plus,
  Activity,
  AlertTriangle,
  TrendingUp,
  Users,
  BarChart3,
  Network,
  Clock,
} from "lucide-react"
import Link from "next/link"

export default function Dashboard() {
  const [currentTime, setCurrentTime] = useState(new Date())
  const [stats, setStats] = useState({
    wantedPersons: 12,
    operations: 8,
    reports: 156,
    personsOfInterest: 42,
  })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString("sr-RS", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    })
  }

  const formatDate = (date: Date) => {
    return date.toLocaleDateString("sr-RS", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    })
  }

  return (
    <div className="space-y-6 pb-10">
      {/* Header section - Administrative Style */}
      <div className="bg-white border border-slate-300 shadow-sm rounded-none p-6 border-l-8 border-l-[#003366]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Shield className="h-5 w-5 text-[#003366]" />
              <span className="text-xs font-bold text-[#003366] uppercase tracking-widest">Информациони систем безбедносних података</span>
            </div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight uppercase">Контролна табла</h1>
            <p className="text-slate-500 text-sm font-medium mt-1 uppercase tracking-tighter">
              Република Србија • Ресор за безбедносне операције (РБО)
            </p>
          </div>
          <div className="flex items-center gap-4 bg-slate-50 border border-slate-200 p-3 rounded-sm">
            <Clock className="h-8 w-8 text-slate-400" />
            <div className="text-right">
              <div className="text-2xl font-mono font-bold text-slate-800 leading-none">{formatTime(currentTime)}</div>
              <div className="text-[10px] font-bold text-slate-500 mt-1 uppercase tracking-wider">{formatDate(currentTime)}</div>
            </div>
          </div>
        </div>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { title: "Тражене особе", value: stats.wantedPersons, icon: AlertTriangle, color: "border-red-600", bg: "bg-red-50", text: "text-red-700", label: "Критично" },
          { title: "Активне операције", value: stats.operations, icon: Shield, color: "border-[#003366]", bg: "bg-slate-50", text: "text-[#003366]", label: "У току" },
          { title: "Службени извештаји", value: stats.reports, icon: FileText, color: "border-emerald-600", bg: "bg-emerald-50", text: "text-emerald-700", label: "Ове недеље" },
          { title: "Особе под надзором", value: stats.personsOfInterest, icon: Users, color: "border-amber-600", bg: "bg-amber-50", text: "text-amber-700", label: "Активно" },
        ].map((item, i) => (
          <Card key={i} className={`rounded-none border-t-0 border-r-0 border-b-0 border-l-4 ${item.color} shadow-sm transition-all hover:translate-y-[-2px]`}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">{item.title}</CardTitle>
              <item.icon className={`h-4 w-4 ${item.text}`} />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-black text-slate-900">{loading ? "..." : item.value}</div>
              <Badge variant="outline" className={`mt-2 rounded-none text-[10px] uppercase font-bold ${item.bg} ${item.text} border-transparent`}>
                {item.label}
              </Badge>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Analytics Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Link Analysis Graph */}
        <Card className="rounded-none border-slate-300 shadow-sm">
          <CardHeader className="border-b bg-slate-50 py-3">
            <CardTitle className="text-sm font-bold flex items-center gap-2 uppercase tracking-tight">
              <Network className="h-4 w-4 text-[#003366]" /> Анализа мреже повезаности
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="relative h-64 flex items-center justify-center bg-slate-50/50 border border-dashed border-slate-200">
              <svg viewBox="0 0 300 250" className="w-full h-full font-sans">
                {/* Connections */}
                <line x1="150" y1="125" x2="80" y2="60" stroke="#003366" strokeWidth="1.5" strokeDasharray="4" />
                <line x1="150" y1="125" x2="220" y2="60" stroke="#003366" strokeWidth="1.5" />
                <line x1="150" y1="125" x2="80" y2="190" stroke="#ef4444" strokeWidth="2" />
                <line x1="150" y1="125" x2="220" y2="190" stroke="#003366" strokeWidth="1" />

                {/* Nodes */}
                <circle cx="150" cy="125" r="18" fill="#003366" />
                <circle cx="80" cy="60" r="12" fill="#64748b" />
                <circle cx="220" cy="60" r="12" fill="#64748b" />
                <circle cx="80" cy="190" r="12" fill="#ef4444" />
                <circle cx="220" cy="190" r="12" fill="#64748b" />

                {/* Labels */}
                <text x="150" y="155" textAnchor="middle" className="fill-slate-900 font-bold text-[10px] uppercase">Главни оперативац</text>
                <text x="80" y="40" textAnchor="middle" className="fill-slate-500 text-[9px] font-bold uppercase">Објекат А-1</text>
                <text x="220" y="40" textAnchor="middle" className="fill-slate-500 text-[9px] font-bold uppercase">Објекат А-2</text>
                <text x="80" y="215" textAnchor="middle" className="fill-red-700 text-[9px] font-black uppercase font-sans">Примарна мета</text>
                <text x="220" y="215" textAnchor="middle" className="fill-slate-500 text-[9px] font-bold uppercase">Сарадник</text>
              </svg>
            </div>
            <p className="mt-4 text-[10px] font-bold text-slate-400 uppercase text-center tracking-tighter">
              Системска визуелизација хијерархије безбедносних објеката
            </p>
          </CardContent>
        </Card>

        {/* Monthly Trend */}
        <Card className="rounded-none border-slate-300 shadow-sm">
          <CardHeader className="border-b bg-slate-50 py-3">
            <CardTitle className="text-sm font-bold flex items-center gap-2 uppercase tracking-tight">
              <TrendingUp className="h-4 w-4 text-emerald-600" /> Оперативна ефикасност
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="relative h-64">
              <svg viewBox="0 0 300 200" className="w-full h-full">
                <line x1="40" y1="20" x2="40" y2="180" stroke="#cbd5e1" strokeWidth="1" />
                <line x1="40" y1="180" x2="280" y2="180" stroke="#cbd5e1" strokeWidth="1" />
                
                {/* Line graph */}
                <polyline
                  points="60,150 100,120 140,130 180,80 220,60 260,40"
                  fill="none"
                  stroke="#003366"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                
                {["Јан", "Феб", "Мар", "Апр", "Мај", "Јун"].map((month, i) => (
                  <text key={i} x={60 + i * 40} y="195" textAnchor="middle" className="fill-slate-400 text-[9px] font-bold uppercase">{month}</text>
                ))}
              </svg>
            </div>
            <p className="mt-4 text-[10px] font-bold text-slate-400 uppercase text-center tracking-tighter">
              Број успешно реализованих налога по месечном кварталу
            </p>
          </CardContent>
        </Card>

        {/* Activity Heatmap */}
        <Card className="rounded-none border-slate-300 shadow-sm">
          <CardHeader className="border-b bg-slate-50 py-3">
            <CardTitle className="text-sm font-bold flex items-center gap-2 uppercase tracking-tight">
              <BarChart3 className="h-4 w-4 text-amber-600" /> Интензитет теренског рада
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="grid grid-cols-7 gap-1">
              {Array.from({ length: 35 }).map((_, i) => {
                const intensities = ["bg-slate-100", "bg-slate-200", "bg-emerald-200", "bg-emerald-400", "bg-emerald-600"];
                const color = intensities[Math.floor(Math.random() * intensities.length)];
                return <div key={i} className={`h-7 w-full rounded-sm ${color} border border-white/20`} />;
              })}
            </div>
            <div className="flex justify-between mt-4 text-[10px] font-bold text-slate-400 uppercase">
              <span>Пон</span>
              <span>Нед</span>
            </div>
            <p className="mt-6 text-[10px] font-bold text-slate-400 uppercase text-center tracking-tighter">
              Термални преглед активности теренских јединица
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions & Recent Log */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="rounded-none border-slate-300 shadow-sm overflow-hidden">
          <CardHeader className="border-b bg-slate-800 text-white py-3">
            <CardTitle className="text-xs font-bold uppercase tracking-widest flex items-center gap-2">
              <Activity className="h-4 w-4 text-blue-400" /> Дневnik последњих промена
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-slate-100">
              {[
                { type: "ПОТЕРНИЦА", desc: "Марко Петровић - издата нова потерnica", time: "12:45", color: "text-red-600" },
                { type: "ИЗВЕШТАЈ", desc: "Успешан надзор објекта В-4", time: "11:20", color: "text-[#003366]" },
                { type: "СИСТЕМ", desc: "Ажурирана база подаataka возила", time: "09:15", color: "text-slate-500" },
                { type: "ОПЕРАЦИЈА", desc: "Почетак акције 'ГРОМ 2024'", time: "08:00", color: "text-emerald-600" },
              ].map((log, i) => (
                <div key={i} className="flex items-center justify-between p-4 hover:bg-slate-50 transition-colors">
                  <div className="flex items-center gap-4">
                    <span className={`text-[10px] font-black w-20 ${log.color}`}>{log.type}</span>
                    <span className="text-sm font-medium text-slate-700">{log.desc}</span>
                  </div>
                  <span className="text-xs font-mono text-slate-400 font-bold">{log.time}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Quick Commands */}
        <div className="grid grid-cols-2 gap-4">
          {[
            { label: "Нова потерница", icon: AlertTriangle, href: "/records/wanted/new", color: "hover:bg-red-50 hover:text-red-700 hover:border-red-200" },
            { label: "Унос објекта", icon: UserCheck, href: "/records/persons-of-interest/new", color: "hover:bg-slate-900 hover:text-white hover:border-slate-900" },
            { label: "Службени запис", icon: FileText, href: "/reports/new", color: "hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-200" },
            { label: "Мапа терена", icon: Activity, href: "/field/maps", color: "hover:bg-amber-50 hover:text-amber-700 hover:border-amber-200" },
          ].map((action, i) => (
            <Button
              key={i}
              asChild
              variant="outline"
              className={`h-full py-8 rounded-none border-slate-300 flex flex-col gap-3 shadow-sm transition-all ${action.color}`}
            >
              <Link href={action.href}>
                <action.icon className="h-6 w-6" />
                <span className="text-xs font-black uppercase tracking-tighter">{action.label}</span>
              </Link>
            </Button>
          ))}
        </div>
      </div>
    </div>
  )
}
