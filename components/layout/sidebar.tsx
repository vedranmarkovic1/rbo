"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  Home,
  Users,
  FileText,
  Settings,
  ChevronDown,
  ChevronRight,
  Search,
  UserCheck,
  Car,
  MapPin,
  Activity,
  Bell,
  Shield,
  ScrollText,
} from "lucide-react"
import { cn } from "@/lib/utils"
import Image from "next/image"

const navigation = [
  { name: "Контролна табла", href: "/dashboard", icon: Home },
  { name: "Корисници", href: "/users", icon: Users },
  { name: "Операције", href: "/operations", icon: Shield },
  {
    name: "Евиденције",
    icon: FileText,
    children: [
      { name: "Особље", href: "/records/personnel", icon: Users },
      { name: "Регистар особа", href: "/records/registry", icon: Users },
      { name: "Тражене особе", href: "/records/wanted", icon: Search },
      { name: "Особе од интереса", href: "/records/persons-of-interest", icon: UserCheck },
      { name: "Возила", href: "/records/vehicles", icon: Car },
      { name: "Службене белешке", href: "/records/official-notes", icon: ScrollText },
    ],
  },
  {
    name: "Теренски рад",
    icon: MapPin,
    children: [
      { name: "Мапе", href: "/field/maps", icon: MapPin },
      { name: "Праћење", href: "/field/tracking", icon: Activity },
      { name: "Извештаји", href: "/field/reports", icon: FileText },
    ],
  },
  { name: "Извештаји", href: "/reports", icon: FileText },
  { name: "Обука", href: "/training", icon: Activity },
  { name: "Обавештења", href: "/notifications", icon: Bell },
  { name: "Дневник активности", href: "/activity-log", icon: Activity },
  { name: "Подешавања", href: "/settings", icon: Settings },
]

export default function Sidebar() {
  const pathname = usePathname()
  const [expandedItems, setExpandedItems] = useState<string[]>(["Евиденције"])

  const toggleExpanded = (name: string) => {
    setExpandedItems((prev) => (prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name]))
  }

  return (
    <div className="flex h-full w-64 flex-col bg-[#f8fafc] border-r border-slate-300 fixed left-0 top-0 bottom-0 z-50 screen-only sidebar shadow-sm">
      <div className="flex h-16 items-center px-4 border-b border-slate-300 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
        <div className="flex items-center space-x-3">
          <Image
            src="/images/design-mode/RBO%20GRB%20OKRUGLI%20NOV(1).png"
            alt="РБО Грб"
            width={34}
            height={34}
            className="object-contain grayscale-[0.2]"
          />
          <div className="flex flex-col">
            <span className="text-[13px] font-black text-slate-900 leading-tight tracking-tight uppercase">РБО</span>
            <span className="text-[10px] font-semibold text-slate-600 leading-tight uppercase tracking-tighter">Ресор за безбедносне операције</span>
          </div>
        </div>
      </div>

      <nav className="flex-1 space-y-0.5 px-0 py-4 overflow-y-auto">
        {navigation.map((item) => {
          if (item.children) {
            const isExpanded = expandedItems.includes(item.name)
            const hasActiveChild = item.children.some(child => pathname === child.href)
            
            return (
              <div key={item.name} className="relative">
                <button
                  onClick={() => toggleExpanded(item.name)}
                  className={cn(
                    "group flex w-full items-center px-4 py-2 text-sm font-semibold transition-colors border-l-4",
                    isExpanded || hasActiveChild
                      ? "bg-slate-200/50 text-slate-900 border-slate-800"
                      : "text-slate-600 border-transparent hover:bg-slate-100 hover:text-slate-900",
                  )}
                >
                  <item.icon className={cn("mr-3 h-4 w-4 flex-shrink-0", isExpanded || hasActiveChild ? "text-slate-900" : "text-slate-400")} />
                  <span className="tracking-tight uppercase text-[12px]">{item.name}</span>
                  {isExpanded ? (
                    <ChevronDown className="ml-auto h-3 w-3 opacity-50" />
                  ) : (
                    <ChevronRight className="ml-auto h-3 w-3 opacity-50" />
                  )}
                </button>
                {isExpanded && (
                  <div className="bg-slate-50/50 border-b border-slate-200">
                    {item.children.map((child) => (
                      <Link
                        key={child.name}
                        href={child.href}
                        className={cn(
                          "group flex items-center pl-11 pr-4 py-2 text-[12px] font-medium transition-all border-l-4",
                          pathname === child.href
                            ? "bg-slate-200 text-[#003366] border-[#003366] font-bold"
                            : "text-slate-600 border-transparent hover:text-slate-900 hover:bg-slate-100",
                        )}
                      >
                        {child.name}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )
          }

          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "group flex items-center px-4 py-2 text-sm font-semibold transition-colors border-l-4",
                pathname === item.href
                  ? "bg-slate-200/80 text-[#003366] border-[#003366] shadow-[inset_0_1px_2px_rgba(0,0,0,0.05)]"
                  : "text-slate-600 border-transparent hover:bg-slate-100 hover:text-slate-900",
              )}
            >
              <item.icon className={cn("mr-3 h-4 w-4 flex-shrink-0", pathname === item.href ? "text-[#003366]" : "text-slate-400")} />
              <span className="tracking-tight uppercase text-[12px]">{item.name}</span>
            </Link>
          )
        })}
      </nav>
      
      <div className="p-4 border-t border-slate-300 bg-slate-100">
        <div className="flex items-center justify-between text-[10px] font-bold text-slate-500 uppercase tracking-widest">
          <span>ИСБП</span>
          <span className="flex items-center">
            <div className="w-2 h-2 rounded-full bg-emerald-500 mr-1 animate-pulse" />
            РБО
          </span>
        </div>
      </div>
    </div>
  )
}
