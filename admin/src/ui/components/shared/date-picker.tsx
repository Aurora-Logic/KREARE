import * as React from "react"
import {
  CalendarIcon,
  XIcon,
} from "@phosphor-icons/react"

import { date as longDate } from "../../lib/format"
import { cn } from "../../lib/utils"
import { Button } from "../ui/button"
import { Calendar } from "../ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "../ui/popover"
import { Separator } from "../ui/separator"

/**
 * A date field built from the shadcn Calendar rather than `<input type=date>`.
 *
 * The native control renders differently in every browser and cannot show the
 * shortcuts a merchandiser actually wants ("today", "in a week"), so it is worth
 * the extra component. Values cross the boundary as ISO strings, which is what
 * the store and any API both hold.
 */
export function DatePicker({
  id,
  value,
  onChange,
  placeholder = "Pick a date",
  clearable = true,
  fromDate,
  toDate,
  className,
  invalid,
  presets,
}: {
  id?: string
  /** ISO string, or null when unset. */
  value: string | null
  onChange: (value: string | null) => void
  placeholder?: string
  clearable?: boolean
  /** Earliest selectable day, so an end date cannot precede a start date. */
  fromDate?: Date
  /** Latest selectable day, so a start date cannot follow an end date. */
  toDate?: Date
  className?: string
  invalid?: boolean
  /** Quick options above the grid. Days from today. */
  presets?: Array<{ label: string; days: number }>
}) {
  const [open, setOpen] = React.useState(false)
  const selected = value ? new Date(value) : undefined

  function pick(date: Date | undefined) {
    if (!date) {
      onChange(null)
      return
    }
    // Noon avoids the value shifting a day when it is later read in another
    // timezone, which is what makes "off by one day" bugs in date fields.
    const normalised = new Date(date)
    normalised.setHours(12, 0, 0, 0)
    onChange(normalised.toISOString())
    setOpen(false)
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      {/* Clear sits beside the trigger, over its right end. Inside it, it was
          a button within a button: a screen reader announced one control, and
          Enter on Clear also opened the calendar. */}
      <div className={cn("relative w-full", className)}>
        <PopoverTrigger
          render={<Button variant="outline" />}
          id={id}
          aria-invalid={invalid ? true : undefined}
          className={cn(
            "w-full justify-start font-normal",
            !value && "text-muted-foreground",
            value && clearable && "pr-9"
          )}
        >
          <CalendarIcon data-icon="inline-start" />
          {value ? longDate(value) : placeholder}
        </PopoverTrigger>
        {value && clearable ? (
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            aria-label="Clear date"
            className="text-muted-foreground absolute top-1/2 right-1 -translate-y-1/2"
            onClick={() => onChange(null)}
          >
            <XIcon />
          </Button>
        ) : null}
      </div>
      <PopoverContent align="start" className="w-auto p-0">
        {presets?.length ? (
          <>
            <div className="flex flex-wrap gap-1.5 p-2.5">
              {presets.map((preset) => (
                <Button
                  key={preset.label}
                  variant="outline"
                  size="xs"
                  onClick={() => {
                    const date = new Date()
                    date.setDate(date.getDate() + preset.days)
                    pick(date)
                  }}
                >
                  {preset.label}
                </Button>
              ))}
            </div>
            <Separator />
          </>
        ) : null}
        <Calendar
          mode="single"
          selected={selected}
          defaultMonth={selected}
          onSelect={pick}
          disabled={[
            ...(fromDate ? [{ before: fromDate }] : []),
            ...(toDate ? [{ after: toDate }] : []),
          ]}
          autoFocus
        />
      </PopoverContent>
    </Popover>
  )
}
