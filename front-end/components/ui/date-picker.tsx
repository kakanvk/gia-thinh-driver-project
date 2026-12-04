"use client"

import * as React from "react"
import { vi } from "date-fns/locale"
import { CalendarIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Input } from "@/components/ui/input"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { cn } from "@/lib/utils"

type DatePickerProps = {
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

const ISO_RE = /^(\d{4})-(\d{2})-(\d{2})$/
const DMY_RE = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/

function isValidYmd(year: number, month: number, day: number): boolean {
  if (month < 1 || month > 12 || day < 1 || day > 31) return false
  const date = new Date(Date.UTC(year, month - 1, day))
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  )
}

// "yyyy-MM-dd" → "dd/MM/yyyy" (chuỗi, không phụ thuộc múi giờ máy).
function isoToDisplay(iso: string): string {
  const match = ISO_RE.exec(iso)
  if (!match) return ""
  return `${match[3]}/${match[2]}/${match[1]}`
}

// Nhận cả "yyyy-MM-dd" và "dd/MM/yyyy"; trả "" cho rỗng, null nếu không hợp lệ.
function parseDate(raw: string): string | null {
  const trimmed = raw.trim()
  if (trimmed === "") return ""
  const iso = ISO_RE.exec(trimmed)
  if (iso) {
    const [, year, month, day] = iso
    return isValidYmd(Number(year), Number(month), Number(day))
      ? trimmed
      : null
  }
  const dmy = DMY_RE.exec(trimmed)
  if (dmy) {
    const [, day, month, year] = dmy
    if (!isValidYmd(Number(year), Number(month), Number(day))) return null
    return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`
  }
  return null
}

function isoToDate(iso: string): Date | undefined {
  const match = ISO_RE.exec(iso)
  if (!match) return undefined
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  if (!isValidYmd(year, month, day)) return undefined
  // Ngày local để tránh lệch một ngày do múi giờ.
  return new Date(year, month - 1, day)
}

function dateToIso(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

export function DatePicker({
  id,
  value,
  onChange,
  disabled,
  placeholder = "dd/mm/yyyy",
  className,
  inputClassName,
  ...aria
}: DatePickerProps) {
  const [text, setText] = React.useState(() => isoToDisplay(value))
  const [open, setOpen] = React.useState(false)
  const [month, setMonth] = React.useState<Date>(
    () => isoToDate(value) ?? new Date()
  )
  const lastValueRef = React.useRef(value)

  // Giá trị đổi từ bên ngoài (nạp form sửa) → cập nhật ô nhập; bỏ qua khi chính ta vừa phát ra.
  React.useEffect(() => {
    if (value === lastValueRef.current) return
    lastValueRef.current = value
    setText(isoToDisplay(value))
  }, [value])

  function emit(next: string) {
    const parsed = parseDate(next)
    if (parsed === null) return
    lastValueRef.current = parsed
    onChange(parsed)
  }

  function handleInput(next: string) {
    setText(next)
    emit(next)
  }

  function pick(date: Date | undefined) {
    if (!date) return
    const iso = dateToIso(date)
    setText(isoToDisplay(iso))
    lastValueRef.current = iso
    onChange(iso)
    setOpen(false)
  }

  return (
    <div className={cn("relative w-full", className)}>
      <Input
        id={id}
        value={text}
        disabled={disabled}
        inputMode="numeric"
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
          if (next) setMonth(isoToDate(value) ?? new Date())
        }}
      >
        <PopoverTrigger
          render={
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              disabled={disabled}
              aria-label="Chọn ngày từ lịch"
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
            selected={isoToDate(value)}
            month={month}
            onMonthChange={setMonth}
            onSelect={pick}
            autoFocus
          />
        </PopoverContent>
      </Popover>
    </div>
  )
}
