"use client"

import { Button } from "@/components/ui/button"
import { ChevronLeft } from "lucide-react"
import { useRouter } from "next/navigation"

export function BackButton() {
  const router = useRouter()

  return (
    <Button variant="outline" size="sm" className="mb-4 flex items-center" onClick={() => router.push("/dashboard")}>
      <ChevronLeft className="mr-1 h-4 w-4" />
      Назад на контролну таблу
    </Button>
  )
}
