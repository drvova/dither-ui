<!-- Month grid calendar: real grid semantics (`role="grid"`, arrows move the
  day, PageUp/PageDown change month, Home/End jump to week edges), an ISO
  YYYY-MM-DD model so timezone math never enters. Today gets a ring, the
  selected day the fill. -->
<script lang="ts">
  import {
    calendarStep,
    clampISO as clampDay,
    monthLabel,
    monthWeeks,
    outsideISO,
    parseISO,
    toISO,
    WEEKDAYS,
  } from "@dither-ui/kit/engine/calendar.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { CalendarProps } from "./props"

  let {
    modelValue = "",
    min,
    max,
    disabled = false,
    class: className,
    onUpdateModelValue,
    onSelect,
  }: CalendarProps = $props()

  const clampISO = (iso: string) => clampDay(iso, min, max)

  // svelte-ignore state_referenced_locally
  let cursor = $state.raw(parseISO(modelValue) ?? new Date())
  // The month in view, as two numbers: the grid is rebuilt when the month
  // turns, not each time the day moves inside it.
  const year = $derived(cursor.getFullYear())
  const month = $derived(cursor.getMonth())
  const label = $derived(monthLabel(cursor))
  const today = toISO(new Date())
  const weeks = $derived(monthWeeks(year, month))

  const isDisabled = (iso: string): boolean => outsideISO(iso, min, max) || disabled

  function moveMonth(delta: number) {
    cursor = new Date(year, month + delta, 1)
  }

  function pick(iso: string) {
    if (isDisabled(iso)) return
    onUpdateModelValue?.(iso)
    onSelect?.(iso)
  }

  function onKeydown(e: KeyboardEvent) {
    const base = parseISO(modelValue) ?? cursor
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault()
      pick(clampISO(toISO(base)))
      return
    }
    const d = calendarStep(e.key, base)
    if (!d) return
    e.preventDefault()
    const next = clampISO(toISO(d))
    cursor = parseISO(next) ?? cursor
    if (!isDisabled(next) && next !== modelValue) onUpdateModelValue?.(next)
  }

  // a model that moves outside the visible month re-centers the grid
  // svelte-ignore state_referenced_locally
  let lastValue = modelValue
  $effect.pre(() => {
    if (modelValue === lastValue) return
    lastValue = modelValue
    const d = parseISO(modelValue)
    if (!d) return
    if (d.getFullYear() !== cursor.getFullYear() || d.getMonth() !== cursor.getMonth()) cursor = d
  })
</script>

<div
  class={cn(
    "w-64 rounded-md border border-border bg-background/60 p-2",
    disabled && "pointer-events-none opacity-40",
    className,
  )}
  ><div class="mb-1 flex items-center justify-between px-1"
    ><button
      type="button"
      aria-label="Previous month"
      class="min-w-6 rounded p-1.5 text-muted-foreground transition-colors hover:text-foreground motion-reduce:transition-none"
      onclick={() => moveMonth(-1)}>‹</button
    ><span class="text-[13px] font-medium">{label}</span><button
      type="button"
      aria-label="Next month"
      class="min-w-6 rounded p-1.5 text-muted-foreground transition-colors hover:text-foreground motion-reduce:transition-none"
      onclick={() => moveMonth(1)}>›</button
    ></div
  ><!-- svelte-ignore a11y_interactive_supports_focus --><div role="grid" aria-label={label} class="grid grid-cols-7 gap-0.5" onkeydown={onKeydown}
    >{#each WEEKDAYS as wd (wd)}<span
        role="columnheader"
        class="py-1 text-center text-[10px] uppercase tracking-wide text-muted-foreground">{wd}</span
      >{/each}{#each weeks as row, w (w)}{#each row as cell (cell.iso)}<button
          id={`dk-cal-${cell.iso}`}
          type="button"
          role="gridcell"
          tabindex={cell.iso === (modelValue || today) ? 0 : -1}
          aria-selected={cell.iso === modelValue}
          aria-current={cell.iso === today ? "date" : undefined}
          disabled={isDisabled(cell.iso)}
          class={cn(
            "aspect-square rounded text-[12px] tabular-nums transition-colors motion-reduce:transition-none",
            cell.iso === modelValue
              ? "bg-accent/20 text-foreground ring-1 ring-accent/60"
              : cell.iso === today
                ? "text-foreground ring-1 ring-foreground/30"
                : cell.inMonth
                  ? "text-foreground/90 hover:bg-accent/10"
                  : "text-muted-foreground hover:bg-accent/10",
          )}
          onclick={() => pick(cell.iso)}>{cell.day}</button
        >{/each}{/each}</div
  ></div
>
