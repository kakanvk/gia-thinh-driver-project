"use client"

import * as React from "react"
import { vi } from "date-fns/locale"
import { CalendarIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"

type DateTimePickerProps = {
  id?: string
  value: string
  onChange: (value: string) => void
  disabled?: boolean
  placeholder?: string
  className?: string
  inputClassName?: string
  "aria-label"?: string
  "aria-invalid"?: boolean
  "aria-describedby"?: string
  "aria-required"?: boolean
}

const ISO_RE = /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})/
const DMY_RE = /^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:[ T,]+(\d{1,2}):(\d{2}))?$/

// 08:00, 08:15, ... 23:45 (15 phút/bước).
const TIME_ITEMS = Array.from({ length: 24 * 4 }, (_, i) => {
  const value = `${String(Math.floor(i / 4)).padStart(2, "0")}:${String(
    (i % 4) * 15
  ).padStart(2, "0")}`
  return { value, label: value }
})

function isValidParts(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number
): boolean {
  if (month < 1 || month > 12 || day < 1 || day > 31) return false
  if (hour < 0 || hour > 23 || minute < 0 || minute > 59) return false
  const date = new Date(Date.UTC(year, month - 1, day))
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  )
}

// "yyyy-MM-ddTHH:mm" → "dd/MM/yyyy HH:mm" (chuỗi, không phụ thuộc múi giờ máy).
function formatDisplay(value: string): string {
  const match = ISO_RE.exec(value)
  if (!match) return ""
  return `${match[3]}/${match[2]}/${match[1]} ${match[4]}:${match[5]}`
}

// Nhận "yyyy-MM-ddTHH:mm" (hoặc có dấu cách) và "dd/MM/yyyy HH:mm"; "" cho rỗng.
function parseDateTime(raw: string): string | null {
  const trimmed = raw.trim()
  if (trimmed === "") return ""
  const iso = ISO_RE.exec(trimmed)
  if (iso) {
    const [, year, month, day, hour, minute] = iso
    return isValidParts(+year, +month, +day, +hour, +minute)
      ? `${year}-${month}-${day}T${hour}:${minute}`
      : null
  }
  const dmy = DMY_RE.exec(trimmed)
  if (dmy) {
    const [, day, month, year, hour = "00", minute = "00"] = dmy
    const hh = hour.padStart(2, "0")
    const mm = minute.padStart(2, "0")
    if (!isValidParts(+year, +month, +day, +hh, +mm)) return null
    return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}T${hh}:${mm}`
  }
  return null
}

function datePart(value: string): string {
  const match = /^(\d{4}-\d{2}-\d{2})T/.exec(value)
  return match ? match[1] : ""
}

function timePart(value: string): string {
  const match = /T(\d{2}:\d{2})/.exec(value)
  return match ? match[1] : ""
}

function isoToDate(iso: string): Date | undefined {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso)
  if (!match) return undefined
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  if (!isValidParts(year, month, day, 0, 0)) return undefined
  return new Date(year, month - 1, day)
}

function dateToIso(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

export function DateTimePicker({
  id,
  value,
  onChange,
  disabled,
  placeholder = "dd/mm/yyyy hh:mm",
  className,
  inputClassName,
  ...aria
}: DateTimePickerProps) {
  const [text, setText] = React.useState(() => formatDisplay(value))
  const [open, setOpen] = React.useState(false)
  const [month, setMonth] = React.useState<Date>(
    () => isoToDate(datePart(value)) ?? new Date()
  )
  const lastValueRef = React.useRef(value)
  const timeId = id ? `${id}-time` : undefined

  React.useEffect(() => {
    if (value === lastValueRef.current) return
    lastValueRef.current = value
    setText(formatDisplay(value))
  }, [value])

  function setIso(iso: string) {
    lastValueRef.current = iso
    setText(formatDisplay(iso))
    onChange(iso)
  }

  function handleInput(next: string) {
    setText(next)
    const parsed = parseDateTime(next)
    if (parsed === null) return
    lastValueRef.current = parsed
    onChange(parsed)
  }

  function pickDate(date: Date | undefined) {
    if (!date) return
    setIso(`${dateToIso(date)}T${timePart(value) || "00:00"}`)
  }

  function pickTime(next: string | null) {
    if (!next) return
    setIso(`${datePart(value) || dateToIso(new Date())}T${next}`)
  }

  const selectedDate = isoToDate(datePart(value))

  return (
    <div className={cn("relative w-full", className)}>
      <Input
        id={id}
        value={text}
        disabled={disabled}
        autoComplete="off"
        placeholder={placeholder}
        aria-label={aria["aria-label"]}
        aria-invalid={aria["aria-invalid"]}
        aria-describedby={aria["aria-describedby"]}
        aria-required={aria["aria-required"]}
        className={cn("pr-9", inputClassName)}
        onChange={(event) => handleInput(event.target.value)}
      />
      <Popover
        open={open}
        onOpenChange={(next) => {
          setOpen(next)
          if (next) setMonth(selectedDate ?? new Date())
        }}
      >
        <PopoverTrigger
          render={
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              disabled={disabled}
              aria-label="Chọn ngày giờ"
              className="absolute top-1/2 right-1 -translate-y-1/2"
            >
              <CalendarIcon />
            </Button>
          }
        />
        <PopoverContent align="end" className="w-auto p-0">
          <Calendar
            mode="single"
            locale={vi}
            selected={selectedDate}
            month={month}
            onMonthChange={setMonth}
            onSelect={pickDate}
            autoFocus
          />
          <div className="flex items-center justify-between gap-2 border-t border-border/70 p-2">
            <Label htmlFor={timeId} className="text-xs text-muted-foreground">
              Giờ
            </Label>
            <Select
              items={TIME_ITEMS}
              value={timePart(value) || null}
              onValueChange={pickTime}
            >
              <SelectTrigger
                id={timeId}
                size="sm"
                className="w-24"
                aria-label="Chọn giờ"
              >
                <SelectValue placeholder="--:--" />
              </SelectTrigger>
              <SelectContent>
                {TIME_ITEMS.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  )
}
