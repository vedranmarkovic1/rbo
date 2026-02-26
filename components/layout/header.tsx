"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Bell, Settings, LogOut, User, ChevronDown } from "lucide-react"
import { useRouter } from "next/navigation"
import Image from "next/image"

export function Header() {
  const router = useRouter()
  const [notifications, setNotifications] = useState(3)

  const handleLogout = async () => {
    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
      })

      if (response.ok) {
        router.push("/login")
      }
    } catch (error) {
      console.error("Logout error:", error)
    }
  }

  return (
    <header className="sticky top-0 z-50 flex h-16 items-center justify-between border-b border-slate-200/60 bg-white/80 backdrop-blur-md px-8 screen-only">
      {/* Left side: Logo & Identity */}
      <div className="flex items-center space-x-4">
        <div className="relative group cursor-pointer" onClick={() => router.push("/")}>
          <Image
            src="/images/design-mode/logo_mod(3).png"
            alt="МО РС"
            width={42}
            height={42}
            className="object-contain print-color transition-transform duration-300 group-hover:scale-105"
          />
        </div>
        
        <div className="hidden md:block h-8 w-[1px] bg-slate-200 mx-2" /> {/* Vertical separator */}
        
        <div className="flex flex-col justify-center">
          <span className="text-[13px] font-bold text-slate-900 leading-none tracking-tight">
            Република Србија
          </span>
          <span className="text-[11px] font-semibold text-slate-500 mt-1 leading-none tracking-wider uppercase">
            МИНИСТАРСТВО ОДБРАНЕ
          </span>
        </div>
      </div>

      {/* Right side: Actions */}
      <div className="flex items-center space-x-5">
        {/* Notifications */}
        <Button 
          variant="ghost" 
          size="icon" 
          className="relative h-9 w-9 rounded-full text-slate-600 hover:bg-slate-100 hover:text-blue-600 transition-colors"
        >
          <Bell className="h-[20px] w-[20px]" />
          {notifications > 0 && (
            <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-medium text-white ring-2 ring-white">
              {notifications}
            </span>
          )}
        </Button>

        {/* User Profile Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button 
              variant="ghost" 
              className="group flex items-center space-x-3 px-2 py-1.5 h-auto hover:bg-slate-100/80 rounded-xl transition-all"
            >
              <div className="relative">
                <Avatar className="h-9 w-9 border-2 border-white shadow-sm group-hover:border-blue-100 transition-colors">
                  <AvatarImage src="https://esdnevnik.rs/img/missing.svg" alt="Ведран Марковић" />
                  <AvatarFallback className="bg-blue-50 text-blue-700 font-bold">ВМ</AvatarFallback>
                </Avatar>
                <div className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-500 border-2 border-white" />
              </div>

              <div className="hidden sm:flex flex-col items-start text-left">
                <span className="text-sm font-semibold text-slate-900 group-hover:text-blue-700 transition-colors">
                  Ведран Марковић
                </span>
                <span className="text-[11px] font-medium text-slate-500 uppercase tracking-tighter">
                  СЛУЖБЕНИК
                </span>
              </div>
              <ChevronDown className="h-4 w-4 text-slate-400 group-hover:text-slate-600 transition-transform group-data-[state=open]:rotate-180" />
            </Button>
          </DropdownMenuTrigger>

          <DropdownMenuContent className="w-60 mt-2 p-1.5 rounded-xl shadow-xl border-slate-200" align="end" forceMount>
            <DropdownMenuLabel className="font-normal p-3">
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-semibold leading-none text-slate-900">vedran.markovic</p>
                <p className="text-[11px] leading-none text-slate-500 uppercase mt-1">СЛУЖБЕНИК</p>
              </div>
            </DropdownMenuLabel>

            <DropdownMenuSeparator className="bg-slate-100" />

            <div className="p-1">
              <DropdownMenuItem 
                className="cursor-pointer rounded-lg py-2 focus:bg-blue-50 focus:text-blue-700" 
                onClick={() => router.push("/settings/profile")}
              >
                <User className="mr-3 h-4 w-4 opacity-70" />
                <span className="font-medium">Профил</span>
              </DropdownMenuItem>

              <DropdownMenuItem 
                className="cursor-pointer rounded-lg py-2 focus:bg-blue-50 focus:text-blue-700" 
                onClick={() => router.push("/settings")}
              >
                <Settings className="mr-3 h-4 w-4 opacity-70" />
                <span className="font-medium">Подешавања</span>
              </DropdownMenuItem>
            </div>

            <DropdownMenuSeparator className="bg-slate-100" />

            <div className="p-1">
              <DropdownMenuItem 
                className="cursor-pointer rounded-lg py-2 text-red-600 focus:bg-red-50 focus:text-red-700" 
                onClick={handleLogout}
              >
                <LogOut className="mr-3 h-4 w-4 opacity-70" />
                <span className="font-medium">Одјави се</span>
              </DropdownMenuItem>
            </div>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
