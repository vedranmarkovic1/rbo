"use client"

import * as React from "react"
import { CalendarIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { cn } from "@/lib/utils"
import { format } from "date-fns"

interface DatePickerWithYearProps {
  date?: Date
  onDateChange: (date: Date | undefined) => void
  placeholder?: string
  required?: boolean
}

export function DatePickerWithYear({
  date,
  onDateChange,
  placeholder = "Изаберите датум",
  required,
}: DatePickerWithYearProps) {
  const [isOpen, setIsOpen] = React.useState(false)
  const [manualInput, setManualInput] = React.useState("")
  const [selectedYear, setSelectedYear] = React.useState<number>(date?.getFullYear() || new Date().getFullYear() - 30)
  const [selectedMonth, setSelectedMonth] = React.useState<number>(date?.getMonth() || 0)

  // Генерисање година (од 1920 до тренутне године)
  const currentYear = new Date().getFullYear()
  const years = Array.from({ length: currentYear - 1920 + 1 }, (_, i) => currentYear - i)

  // Месеци
  const months = [
    "Јануар",
    "Фебруар",
    "Март",
    "Април",
    "Мај",
    "Јун",
    "Јул",
    "Август",
    "Септембар",
    "Октобар",
    "Новембар",
    "Децембар",
  ]

  // Ажурирање календара када се промени година или месец
  const calendarDate = new Date(selectedYear, selectedMonth, 1)

  // Хендловање мануелног уноса
  const handleManualInput = (value: string) => {
    setManualInput(value)

    // Покушај парсирања датума у формату dd.mm.yyyy или dd/mm/yyyy
    const dateRegex = /^(\d{1,2})[./](\d{1,2})[./](\d{4})$/
    const match = value.match(dateRegex)

    if (match) {
      const [, day, month, year] = match
      const parsedDate = new Date(Number.parseInt(year), Number.parseInt(month) - 1, Number.parseInt(day))

      if (
        parsedDate.getDate() == Number.parseInt(day) &&
        parsedDate.getMonth() == Number.parseInt(month) - 1 &&
        parsedDate.getFullYear() == Number.parseInt(year)
      ) {
        onDateChange(parsedDate)
        setSelectedYear(Number.parseInt(year))
        setSelectedMonth(Number.parseInt(month) - 1)
      }
    }
  }

  // Ажурирање мануелног инпута када се промени датум
  React.useEffect(() => {
    if (date) {
      setManualInput(format(date, "dd.MM.yyyy"))
    }
  }, [date])

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-2 gap-2">
        {/* Мануелни унос */}
        <div>
          <Label className="text-xs text-muted-foreground">Унесите ручно</Label>
          <Input
            placeholder="дд.мм.гггг"
            value={manualInput}
            onChange={(e) => handleManualInput(e.target.value)}
            className="text-sm"
          />
        </div>

        {/* Календар */}
        <div>
          <Label className="text-xs text-muted-foreground">Или изаберите</Label>
          <Popover open={isOpen} onOpenChange={setIsOpen}>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn("w-full justify-start text-left font-normal text-sm", !date && "text-muted-foreground")}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {date ? format(date, "dd.MM.yyyy") : placeholder}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <div className="p-3 border-b">
                <div className="flex items-center justify-between mb-2">
                  <Select
                    value={selectedYear.toString()}
                    onValueChange={(value) => setSelectedYear(Number.parseInt(value))}
                  >
                    <SelectTrigger className="w-[100px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="max-h-[200px]">
                      {years.map((year) => (
                        <SelectItem key={year} value={year.toString()}>
                          {year}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Select
                    value={selectedMonth.toString()}
                    onValueChange={(value) => setSelectedMonth(Number.parseInt(value))}
                  >
                    <SelectTrigger className="w-[120px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {months.map((month, index) => (
                        <SelectItem key={index} value={index.toString()}>
                          {month}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <Calendar
                mode="single"
                selected={date}
                onSelect={(selectedDate) => {
                  onDateChange(selectedDate)
                  setIsOpen(false)
                }}
                month={calendarDate}
                onMonthChange={(newMonth) => {
                  setSelectedYear(newMonth.getFullYear())
                  setSelectedMonth(newMonth.getMonth())
                }}
                initialFocus
              />
            </PopoverContent>
          </Popover>
        </div>
      </div>
    </div>
  )
}
