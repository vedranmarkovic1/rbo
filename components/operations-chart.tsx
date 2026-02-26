"use client"

import { useEffect, useRef } from "react"
import { Card } from "@/components/ui/card"

interface OperationsChartProps {
  completed: number
  inProgress: number
  planned: number
}

export function OperationsChart({ completed, inProgress, planned }: OperationsChartProps) {
  const chartRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!chartRef.current) return

    const total = completed + inProgress + planned
    if (total === 0) return

    const completedPercent = (completed / total) * 100
    const inProgressPercent = (inProgress / total) * 100
    const plannedPercent = (planned / total) * 100

    const completedEl = document.createElement("div")
    completedEl.className = "h-full bg-green-500"
    completedEl.style.width = `${completedPercent}%`
    completedEl.title = `Завршене: ${completed}`

    const inProgressEl = document.createElement("div")
    inProgressEl.className = "h-full bg-blue-500"
    inProgressEl.style.width = `${inProgressPercent}%`
    inProgressEl.title = `У току: ${inProgress}`

    const plannedEl = document.createElement("div")
    plannedEl.className = "h-full bg-gray-300"
    plannedEl.style.width = `${plannedPercent}%`
    plannedEl.title = `Планиране: ${planned}`

    chartRef.current.innerHTML = ""
    chartRef.current.appendChild(completedEl)
    chartRef.current.appendChild(inProgressEl)
    chartRef.current.appendChild(plannedEl)
  }, [completed, inProgress, planned])

  return (
    <div className="space-y-4">
      <div ref={chartRef} className="w-full h-8 flex rounded-md overflow-hidden"></div>

      <div className="grid grid-cols-3 gap-2">
        <Card className="p-2">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            <div>
              <p className="text-sm font-medium">Завршене</p>
              <p className="text-xl font-bold">{completed}</p>
            </div>
          </div>
        </Card>

        <Card className="p-2">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
            <div>
              <p className="text-sm font-medium">У току</p>
              <p className="text-xl font-bold">{inProgress}</p>
            </div>
          </div>
        </Card>

        <Card className="p-2">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-gray-300 rounded-full"></div>
            <div>
              <p className="text-sm font-medium">Планиране</p>
              <p className="text-xl font-bold">{planned}</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}
