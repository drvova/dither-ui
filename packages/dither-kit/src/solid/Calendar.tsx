import { createEffect, createMemo, createSignal, For, mergeProps, on, onMount } from "solid-js"
import {
  calendarStep,
  clampISO as clampDay,
  monthLabel,
  monthWeeks,
  outsideISO,
  parseISO,
  toISO,
  WEEKDAYS,
} from "../engine/calendar"
import { cn } from "../tailwind/lib"

/** Month grid calendar: real grid semantics (`role="grid"`, arrows move the
 * day, PageUp/PageDown change month, Home/End jump to week edges), ISO
 * YYYY-MM-DD model so timezone math never enters the picture. Today gets a
 * ring, the selected day gets the fill. */
export type CalendarProps = {
  /** @docs string (ISO date, with onUpdateModelValue) */
  modelValue?: string
  /** @docs string (ISO) */
  min?: string
  /** @docs string (ISO) */
  max?: string
  disabled?: boolean
  class?: string
  onUpdateModelValue?: (value: string) => void
  onSelect?: (value: string) => void
}

export default function Calendar(raw: CalendarProps) {
  const props = mergeProps({ modelValue: "", disabled: false }, raw)

  const clampISO = (iso: string) => clampDay(iso, props.min, props.max)

  const [cursor, setCursor] = createSignal(parseISO(props.modelValue) ?? new Date())
  // The month in view, as two numbers: the grid is rebuilt when the month
  // turns, not each time the day moves inside it.
  const year = createMemo(() => cursor().getFullYear())
  const month = createMemo(() => cursor().getMonth())

  const MONTH_LABEL = createMemo(() => monthLabel(cursor()))

  const today = toISO(new Date())

  const weeks = createMemo(() => monthWeeks(year(), month()))

  function isDisabled(iso: string): boolean {
    return outsideISO(iso, props.min, props.max) || props.disabled
  }

  function moveMonth(delta: number) {
    setCursor(new Date(year(), month() + delta, 1))
  }

  function pick(iso: string) {
    if (isDisabled(iso)) return
    props.onUpdateModelValue?.(iso)
    props.onSelect?.(iso)
  }

  function onKeydown(e: KeyboardEvent) {
    const base = parseISO(props.modelValue) ?? cursor()
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault()
      pick(clampISO(toISO(base)))
      return
    }
    const d = calendarStep(e.key, base)
    if (!d) return
    e.preventDefault()
    const next = clampISO(toISO(d))
    setCursor((was) => parseISO(next) ?? was)
    if (!isDisabled(next) && next !== props.modelValue) props.onUpdateModelValue?.(next)
  }

  // a model that moves outside the visible month re-centers the grid
  onMount(() => {
    createEffect(
      on(
        () => props.modelValue,
        (v) => {
          const d = parseISO(v)
          if (!d) return
          if (d.getFullYear() !== cursor().getFullYear() || d.getMonth() !== cursor().getMonth()) {
            setCursor(d)
          }
        },
        { defer: true },
      ),
    )
  })

  return (
    <div
      class={cn(
        "w-64 rounded-md border border-border bg-background/60 p-2",
        props.disabled && "pointer-events-none opacity-40",
        props.class,
      )}
    >
      <div class="mb-1 flex items-center justify-between px-1">
        <button
          type="button"
          aria-label="Previous month"
          class="min-w-6 rounded p-1.5 text-muted-foreground transition-colors hover:text-foreground motion-reduce:transition-none"
          onClick={() => moveMonth(-1)}
        >
          ‹
        </button>
        <span class="text-[13px] font-medium">{MONTH_LABEL()}</span>
        <button
          type="button"
          aria-label="Next month"
          class="min-w-6 rounded p-1.5 text-muted-foreground transition-colors hover:text-foreground motion-reduce:transition-none"
          onClick={() => moveMonth(1)}
        >
          ›
        </button>
      </div>
      <div role="grid" aria-label={MONTH_LABEL()} class="grid grid-cols-7 gap-0.5" onKeyDown={onKeydown}>
        <For each={WEEKDAYS}>
          {(wd) => (
            <span
              role="columnheader"
              class="py-1 text-center text-[10px] uppercase tracking-wide text-muted-foreground"
            >
              {wd}
            </span>
          )}
        </For>
        <For each={weeks()}>
          {(row) => (
            <For each={row}>
              {(cell) => (
                <button
                  id={`dk-cal-${cell.iso}`}
                  type="button"
                  role="gridcell"
                  tabindex={cell.iso === (props.modelValue || today) ? 0 : -1}
                  aria-selected={cell.iso === props.modelValue}
                  aria-current={cell.iso === today ? "date" : undefined}
                  disabled={isDisabled(cell.iso)}
                  class={cn(
                    "aspect-square rounded text-[12px] tabular-nums transition-colors motion-reduce:transition-none",
                    cell.iso === props.modelValue
                      ? "bg-accent/20 text-foreground ring-1 ring-accent/60"
                      : cell.iso === today
                        ? "text-foreground ring-1 ring-foreground/30"
                        : cell.inMonth
                          ? "text-foreground/90 hover:bg-accent/10"
                          : "text-muted-foreground hover:bg-accent/10",
                  )}
                  onClick={() => pick(cell.iso)}
                >
                  {cell.day}
                </button>
              )}
            </For>
          )}
        </For>
      </div>
    </div>
  )
}
