"use client"

import { useState, useEffect } from "react"
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts"

interface OperationData {
  name: string
  value: number
  color: string
}

export function OperationsPieChart() {
  const [data, setData] = useState<OperationData[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchOperationsData()
  }, [])

  const fetchOperationsData = async () => {
    try {
      const response = await fetch("/api/operations")
      if (response.ok) {
        const operations = await response.json()

        // Count operations by status
        const statusCounts = operations.reduce((acc: any, operation: any) => {
          const status = operation.status || "unknown"
          acc[status] = (acc[status] || 0) + 1
          return acc
        }, {})

        // Convert to chart data with Serbian translations
        const chartData: OperationData[] = Object.entries(statusCounts).map(([status, count]) => ({
          name: getStatusTranslation(status),
          value: count as number,
          color: getStatusColor(status),
        }))

        setData(chartData)
      }
    } catch (error) {
      console.error("Error fetching operations data:", error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusTranslation = (status: string): string => {
    const translations: { [key: string]: string } = {
      active: "Активне",
      completed: "Завршене",
      pending: "На чекању",
      cancelled: "Отказане",
      planning: "У планирању",
      in_progress: "У току",
      unknown: "Непознато",
    }
    return translations[status] || status
  }

  const getStatusColor = (status: string): string => {
    const colors: { [key: string]: string } = {
      active: "#10b981",
      completed: "#3b82f6",
      pending: "#f59e0b",
      cancelled: "#ef4444",
      planning: "#8b5cf6",
      in_progress: "#06b6d4",
      unknown: "#6b7280",
    }
    return colors[status] || "#6b7280"
  }

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="font-medium">{payload[0].name}</p>
          <p className="text-sm text-gray-600">
            Број операција: <span className="font-medium">{payload[0].value}</span>
          </p>
        </div>
      )
    }
    return null
  }

  if (loading) {
    return (
      <div className="h-64 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (data.length === 0) {
    return <div className="h-64 flex items-center justify-center text-gray-500">Нема података о операцијама</div>
  }

  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} cx="50%" cy="50%" innerRadius={40} outerRadius={80} paddingAngle={2} dataKey="value">
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend verticalAlign="bottom" height={36} formatter={(value) => <span className="text-sm">{value}</span>} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}
