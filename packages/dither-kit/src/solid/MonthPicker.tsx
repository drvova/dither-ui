import { createMemo, createSignal, For, mergeProps } from "solid-js"
import { monthISO, MONTHS, monthStep, parseMonth } from "../engine/calendar"
import { cn } from "../tailwind/lib"

export type MonthPickerProps = {
  /** @docs string (YYYY-MM, with onUpdateModelValue) */
  modelValue?: string
  onUpdateModelValue?: (value: string) => void
  disabled?: boolean
  class?: string
}

/** Year + twelve-month grid: model is `YYYY-MM`, arrows roam the grid,
 * PageUp/PageDown shift the year, the current month gets a ring. */
export default function MonthPicker(raw: MonthPickerProps) {
  const props = mergeProps({ modelValue: "", disabled: false }, raw)

  const parsed = createMemo(() => parseMonth(props.modelValue))
  const [year, setYear] = createSignal(parsed().year)
  const [active, setActive] = createSignal(parsed().month)
  const now = new Date()

  function iso(month: number, y = year()): string {
    return monthISO(y, month)
  }

  function shiftYear(delta: number) {
    setYear((y) => y + delta)
  }

  function choose(month: number) {
    setActive(month)
    props.onUpdateModelValue?.(iso(month))
  }

  function onKeydown(e: KeyboardEvent) {
    if (e.key === "PageUp") {
      e.preventDefault()
      shiftYear(-1)
      return
    } else if (e.key === "PageDown") {
      e.preventDefault()
      shiftYear(1)
      return
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault()
      choose(active())
      return
    }
    const next = monthStep(e.key, active())
    if (next === null) return
    e.preventDefault()
    setActive(next)
    props.onUpdateModelValue?.(iso(next))
  }

  return (
    <div
      class={cn(
        "w-56 rounded-md border border-border bg-background/60 p-2",
        props.disabled && "pointer-events-none opacity-40",
        props.class,
      )}
    >
      <div class="mb-1.5 flex items-center justify-between px-1">
        <button
          type="button"
          aria-label="Previous year"
          class="min-w-6 rounded p-1.5 text-muted-foreground transition-colors hover:text-foreground motion-reduce:transition-none"
          onClick={() => shiftYear(-1)}
        >
          ‹
        </button>
        <span class="text-[13px] font-medium tabular-nums">{year()}</span>
        <button
          type="button"
          aria-label="Next year"
          class="min-w-6 rounded p-1.5 text-muted-foreground transition-colors hover:text-foreground motion-reduce:transition-none"
          onClick={() => shiftYear(1)}
        >
          ›
        </button>
      </div>
      <div role="group" aria-label={`Months of ${year()}`} class="grid grid-cols-3 gap-1" onKeyDown={onKeydown}>
        <For each={MONTHS}>
          {(label, m) => (
            <button
              type="button"
              tabindex={m() === active() ? 0 : -1}
              aria-pressed={iso(m()) === props.modelValue}
              class={`rounded px-1 py-2 text-[12px] transition-colors motion-reduce:transition-none ${
                iso(m()) === props.modelValue
                  ? "bg-accent/20 text-foreground ring-1 ring-accent/60"
                  : m() === now.getMonth() && year() === now.getFullYear()
                    ? "text-foreground ring-1 ring-foreground/30 hover:bg-accent/10"
                    : "text-muted-foreground hover:bg-accent/10 hover:text-foreground"
              }`}
              onClick={() => choose(m())}
            >
              {label}
            </button>
          )}
        </For>
      </div>
    </div>
  )
}
