import * as React from "react"
import { Select as SelectPrimitive } from "@base-ui/react/select"
import {
  DayPicker,
  getDefaultClassNames,
  useDayPicker,
  type DayButton,
  type DropdownProps,
  type Locale,
  type Matcher,
} from "react-day-picker"

import { cn } from "../../lib/utils"
import { Button, buttonVariants } from "./button"
import { CaretLeftIcon, CaretRightIcon, CaretDownIcon, CheckIcon } from "@phosphor-icons/react"

// ---------- How far the month and year pickers reach ----------

// Every calendar opens with a month and a year to pick from, so the range
// they offer has to be sensible without each caller spelling it out. It is
// read from what the caller already says: `{ before: day }` means nothing
// earlier can be picked, so the lists start at that month; `{ after: day }`
// ends them there. Without either, the lists reach five years back (logs,
// reports, bills) and two years ahead (press dates, plates). A chosen date
// outside that window widens it, so a value is never hidden behind the lists.
const YEARS_BACK = 5
const YEARS_AHEAD = 2

const monthStart = (date: Date) => new Date(date.getFullYear(), date.getMonth(), 1)

function isDate(value: unknown): value is Date {
  return value instanceof Date && !Number.isNaN(value.getTime())
}

function navBounds(
  disabled: Matcher | Matcher[] | undefined,
  shown: unknown[]
): { start: Date; end: Date } {
  const now = new Date()
  let start: Date | undefined
  let end: Date | undefined
  const matchers = disabled === undefined ? [] : Array.isArray(disabled) ? disabled : [disabled]
  for (const m of matchers) {
    if (typeof m !== "object" || isDate(m) || Array.isArray(m)) continue
    const before = "before" in m ? m.before : undefined
    const after = "after" in m ? m.after : undefined
    // Only a one-sided rule bounds the lists; { before, after } together is
    // a gap in the middle, not an edge.
    if (isDate(before) && after === undefined && (!start || before > start)) start = before
    if (isDate(after) && before === undefined && (!end || after < end)) end = after
  }
  start = monthStart(start ?? new Date(now.getFullYear() - YEARS_BACK, 0, 1))
  end = monthStart(end ?? new Date(now.getFullYear() + YEARS_AHEAD, 11, 1))
  for (const value of shown.flatMap((v) =>
    isDate(v) ? [v] : Array.isArray(v) ? v : v && typeof v === "object" ? Object.values(v) : []
  )) {
    if (!isDate(value)) continue
    if (value < start) start = monthStart(value)
    if (value > end) end = monthStart(value)
  }
  if (end < start) end = start
  return { start, end }
}

// ---------- The month and year pickers ----------

// One picker in the caption: looks like the product's fields (square, a
// hairline, text-sm), opens a list below, and is a real listbox to the
// keyboard: Enter or the arrow keys open it, typing "s" jumps to September,
// Escape closes it and leaves the calendar open. On a touch screen the
// trigger keeps its size and grows an invisible 44px target, and the list
// rows are 44px (index.css) at 16px text.
function CalendarSelect({
  options,
  value,
  onChange,
  disabled,
  "aria-label": ariaLabel,
  long,
}: DropdownProps & { long?: (value: number) => string }) {
  const current = options?.find((option) => option.value === Number(value))
  if (!options || options.length === 0 || !current) return null
  // A single year to offer is a word, not a control.
  if (options.length === 1) {
    return <span className="px-1 text-sm font-medium tabular-nums">{current.label}</span>
  }
  return (
    <SelectPrimitive.Root
      value={current.value}
      disabled={disabled}
      onValueChange={(next: number | null) => {
        if (next === null) return
        onChange?.({ target: { value: String(next) } } as React.ChangeEvent<HTMLSelectElement>)
      }}
    >
      <SelectPrimitive.Trigger
        aria-label={ariaLabel}
        data-own-target
        data-slot="calendar-select"
        className="relative inline-flex h-7 items-center gap-1 border border-input bg-background pr-1.5 pl-2 text-sm font-medium tabular-nums transition-colors outline-none select-none hover:bg-muted focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring/50 data-popup-open:bg-muted disabled:opacity-50 dark:bg-input/30 dark:hover:bg-input/50 pointer-coarse:h-9 pointer-coarse:text-base pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:-inset-y-1"
      >
        {current.label}
        <SelectPrimitive.Icon className="flex text-muted-foreground">
          <CaretDownIcon className="size-3.5" />
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>
      <SelectPrimitive.Portal>
        <SelectPrimitive.Positioner
          alignItemWithTrigger={false}
          side="bottom"
          align="start"
          sideOffset={4}
          className="isolate z-50 outline-none"
        >
          <SelectPrimitive.Popup
            data-slot="calendar-select-content"
            className="min-w-(--anchor-width) origin-(--transform-origin) bg-popover text-popover-foreground shadow-md ring-1 ring-foreground/10 outline-none transition-[opacity,scale] duration-100 ease-out data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0 motion-reduce:transition-none"
          >
            <SelectPrimitive.List className="max-h-[min(18rem,var(--available-height))] scroll-py-1 overflow-y-auto overscroll-contain py-1">
              {options.map((option) => (
                <SelectPrimitive.Item
                  key={option.value}
                  value={option.value}
                  disabled={option.disabled}
                  className="relative flex cursor-default items-center gap-3 py-1.5 pr-8 pl-2.5 text-sm tabular-nums outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-40 data-highlighted:bg-accent data-highlighted:text-accent-foreground data-selected:font-medium pointer-coarse:text-base"
                >
                  <SelectPrimitive.ItemText>{long ? long(option.value) : option.label}</SelectPrimitive.ItemText>
                  <SelectPrimitive.ItemIndicator className="absolute right-2 flex text-primary dark:text-sidebar-primary">
                    <CheckIcon className="size-4" />
                  </SelectPrimitive.ItemIndicator>
                </SelectPrimitive.Item>
              ))}
            </SelectPrimitive.List>
          </SelectPrimitive.Popup>
        </SelectPrimitive.Positioner>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  )
}

// The caption shows "Oct"; the list spells the months out.
function CalendarMonthsDropdown(props: DropdownProps) {
  const { dayPickerProps } = useDayPicker()
  const code = dayPickerProps.locale?.code
  return (
    <CalendarSelect
      {...props}
      long={(month) => new Date(2000, month, 1).toLocaleString(code, { month: "long" })}
    />
  )
}

function CalendarYearsDropdown(props: DropdownProps) {
  return <CalendarSelect {...props} />
}

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  captionLayout = "dropdown",
  buttonVariant = "ghost",
  locale,
  formatters,
  labels,
  components,
  ...props
}: React.ComponentProps<typeof DayPicker> & {
  buttonVariant?: React.ComponentProps<typeof Button>["variant"]
}) {
  const defaultClassNames = getDefaultClassNames()
  const picksYears = captionLayout === "dropdown" || captionLayout === "dropdown-years"
  const bounds =
    picksYears && (!props.startMonth || !props.endMonth)
      ? navBounds(props.disabled, [
          "selected" in props ? props.selected : undefined,
          props.defaultMonth,
          props.month,
        ])
      : undefined

  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn(
        "group/calendar bg-background p-2 [--cell-size:--spacing(8)] [--cell-radius:var(--radius-md)] in-data-[slot=card-content]:bg-transparent in-data-[slot=popover-content]:bg-transparent in-data-[slot=sheet-content]:bg-transparent in-data-[slot=dialog-content]:bg-transparent",
        String.raw`rtl:**:[.rdp-button\_next>svg]:rotate-180`,
        String.raw`rtl:**:[.rdp-button\_previous>svg]:rotate-180`,
        className
      )}
      captionLayout={captionLayout}
      locale={locale}
      formatters={{
        formatMonthDropdown: (date) =>
          date.toLocaleString(locale?.code, { month: "short" }),
        ...formatters,
      }}
      labels={{
        labelMonthDropdown: () => "Month",
        labelYearDropdown: () => "Year",
        ...labels,
      }}
      classNames={{
        root: cn("w-fit", defaultClassNames.root),
        months: cn(
          "relative flex flex-col gap-4 md:flex-row",
          defaultClassNames.months
        ),
        month: cn("flex w-full flex-col gap-4", defaultClassNames.month),
        nav: cn(
          "absolute inset-x-0 top-0 flex w-full items-center justify-between gap-1",
          defaultClassNames.nav
        ),
        button_previous: cn(
          buttonVariants({ variant: buttonVariant }),
          "size-(--cell-size) p-0 select-none aria-disabled:opacity-50",
          defaultClassNames.button_previous
        ),
        button_next: cn(
          buttonVariants({ variant: buttonVariant }),
          "size-(--cell-size) p-0 select-none aria-disabled:opacity-50",
          defaultClassNames.button_next
        ),
        month_caption: cn(
          "flex h-(--cell-size) w-full items-center justify-center px-(--cell-size)",
          defaultClassNames.month_caption
        ),
        dropdowns: cn(
          "flex h-(--cell-size) w-full items-center justify-center gap-1.5 text-sm font-medium",
          defaultClassNames.dropdowns
        ),
        dropdown_root: cn(
          "relative rounded-(--cell-radius)",
          defaultClassNames.dropdown_root
        ),
        dropdown: cn(
          "absolute inset-0 bg-popover opacity-0",
          defaultClassNames.dropdown
        ),
        caption_label: cn(
          "font-medium select-none",
          captionLayout === "label"
            ? "text-sm"
            : "flex items-center gap-1 rounded-(--cell-radius) text-sm [&>svg]:size-3.5 [&>svg]:text-muted-foreground",
          defaultClassNames.caption_label
        ),
        month_grid: cn("w-full border-collapse", defaultClassNames.month_grid),
        weekdays: cn("flex", defaultClassNames.weekdays),
        weekday: cn(
          "flex-1 rounded-(--cell-radius) text-[0.8rem] font-normal text-muted-foreground select-none",
          defaultClassNames.weekday
        ),
        week: cn("mt-2 flex w-full", defaultClassNames.week),
        week_number_header: cn(
          "w-(--cell-size) select-none",
          defaultClassNames.week_number_header
        ),
        week_number: cn(
          "text-[0.8rem] text-muted-foreground select-none",
          defaultClassNames.week_number
        ),
        day: cn(
          "group/day relative aspect-square h-full w-full rounded-(--cell-radius) p-0 text-center select-none [&:last-child[data-selected=true]_button]:rounded-r-(--cell-radius)",
          props.showWeekNumber
            ? "[&:nth-child(2)[data-selected=true]_button]:rounded-l-(--cell-radius)"
            : "[&:first-child[data-selected=true]_button]:rounded-l-(--cell-radius)",
          defaultClassNames.day
        ),
        range_start: cn(
          "relative isolate z-0 rounded-l-(--cell-radius) bg-muted after:absolute after:inset-y-0 after:right-0 after:w-4 after:bg-muted",
          defaultClassNames.range_start
        ),
        range_middle: cn("rounded-none", defaultClassNames.range_middle),
        range_end: cn(
          "relative isolate z-0 rounded-r-(--cell-radius) bg-muted after:absolute after:inset-y-0 after:left-0 after:w-4 after:bg-muted",
          defaultClassNames.range_end
        ),
        today: cn(
          "rounded-(--cell-radius) bg-muted text-foreground data-[selected=true]:rounded-none",
          defaultClassNames.today
        ),
        outside: cn(
          "text-muted-foreground aria-selected:text-muted-foreground",
          defaultClassNames.outside
        ),
        disabled: cn(
          "text-muted-foreground opacity-50",
          defaultClassNames.disabled
        ),
        hidden: cn("invisible", defaultClassNames.hidden),
        ...classNames,
      }}
      components={{
        Root: ({ className, rootRef, ...props }) => {
          return (
            <div
              data-slot="calendar"
              ref={rootRef}
              className={cn(className)}
              {...props}
            />
          )
        },
        Chevron: ({ className, orientation, ...props }) => {
          if (orientation === "left") {
            return (
              <CaretLeftIcon className={cn("size-4", className)} {...props} />
            )
          }

          if (orientation === "right") {
            return (
              <CaretRightIcon className={cn("size-4", className)} {...props} />
            )
          }

          return (
            <CaretDownIcon className={cn("size-4", className)} {...props} />
          )
        },
        DayButton: ({ ...props }) => (
          <CalendarDayButton locale={locale} {...props} />
        ),
        WeekNumber: ({ children, ...props }) => {
          return (
            <td {...props}>
              <div className="flex size-(--cell-size) items-center justify-center text-center">
                {children}
              </div>
            </td>
          )
        },
        MonthsDropdown: CalendarMonthsDropdown,
        YearsDropdown: CalendarYearsDropdown,
        ...components,
      }}
      {...props}
      startMonth={props.startMonth ?? bounds?.start}
      endMonth={props.endMonth ?? bounds?.end}
    />
  )
}

function CalendarDayButton({
  className,
  day,
  modifiers,
  locale,
  ...props
}: React.ComponentProps<typeof DayButton> & { locale?: Partial<Locale> }) {
  const defaultClassNames = getDefaultClassNames()

  const ref = React.useRef<HTMLButtonElement>(null)
  React.useEffect(() => {
    if (modifiers.focused) ref.current?.focus()
  }, [modifiers.focused])

  return (
    <Button
      variant="ghost"
      size="icon"
      data-day={day.date.toLocaleDateString(locale?.code)}
      data-selected-single={
        modifiers.selected &&
        !modifiers.range_start &&
        !modifiers.range_end &&
        !modifiers.range_middle
      }
      data-range-start={modifiers.range_start}
      data-range-end={modifiers.range_end}
      data-range-middle={modifiers.range_middle}
      className={cn(
        "relative isolate z-10 flex aspect-square size-auto w-full min-w-(--cell-size) flex-col gap-1 border-0 leading-none font-normal group-data-[focused=true]/day:relative group-data-[focused=true]/day:z-10 group-data-[focused=true]/day:border-ring group-data-[focused=true]/day:ring-[3px] group-data-[focused=true]/day:ring-ring/50 data-[range-end=true]:rounded-(--cell-radius) data-[range-end=true]:rounded-r-(--cell-radius) data-[range-end=true]:bg-primary data-[range-end=true]:text-primary-foreground data-[range-middle=true]:rounded-none data-[range-middle=true]:bg-muted data-[range-middle=true]:text-foreground data-[range-start=true]:rounded-(--cell-radius) data-[range-start=true]:rounded-l-(--cell-radius) data-[range-start=true]:bg-primary data-[range-start=true]:text-primary-foreground data-[selected-single=true]:bg-primary data-[selected-single=true]:text-primary-foreground dark:hover:text-foreground [&>span]:text-xs [&>span]:opacity-70",
        defaultClassNames.day,
        className
      )}
      {...props}
    />
  )
}

export { Calendar, CalendarDayButton }
