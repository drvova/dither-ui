<!-- Year and a twelve-month grid: the model is `YYYY-MM`, arrows roam the
  grid, PageUp/PageDown shift the year, the current month gets a ring. -->
<script lang="ts">
  import { monthISO, MONTHS, monthStep, parseMonth } from "@dither-ui/kit/engine/calendar.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { MonthPickerProps } from "./props"

  let { modelValue = "", onUpdateModelValue, disabled = false, class: className }: MonthPickerProps = $props()

  // svelte-ignore state_referenced_locally
  const parsed = parseMonth(modelValue)
  let year = $state(parsed.year)
  let active = $state(parsed.month)
  const now = new Date()

  const iso = (month: number, y = year): string => monthISO(y, month)

  function shiftYear(delta: number) {
    year += delta
  }

  function choose(month: number) {
    active = month
    onUpdateModelValue?.(iso(month))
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
      choose(active)
      return
    }
    const next = monthStep(e.key, active)
    if (next === null) return
    e.preventDefault()
    active = next
    onUpdateModelValue?.(iso(next))
  }
</script>

<div
  class={cn(
    "w-56 rounded-md border border-border bg-background/60 p-2",
    disabled && "pointer-events-none opacity-40",
    className,
  )}
  ><div class="mb-1.5 flex items-center justify-between px-1"
    ><button
      type="button"
      aria-label="Previous year"
      class="min-w-6 rounded p-1.5 text-muted-foreground transition-colors hover:text-foreground motion-reduce:transition-none"
      onclick={() => shiftYear(-1)}>‹</button
    ><span class="text-[13px] font-medium tabular-nums">{year}</span><button
      type="button"
      aria-label="Next year"
      class="min-w-6 rounded p-1.5 text-muted-foreground transition-colors hover:text-foreground motion-reduce:transition-none"
      onclick={() => shiftYear(1)}>›</button
    ></div
  ><!-- svelte-ignore a11y_no_noninteractive_element_interactions --><div role="group" aria-label={`Months of ${year}`} class="grid grid-cols-3 gap-1" onkeydown={onKeydown}
    >{#each MONTHS as label, m (m)}<button
        type="button"
        tabindex={m === active ? 0 : -1}
        aria-pressed={iso(m) === modelValue}
        class={`rounded px-1 py-2 text-[12px] transition-colors motion-reduce:transition-none ${
          iso(m) === modelValue
            ? "bg-accent/20 text-foreground ring-1 ring-accent/60"
            : m === now.getMonth() && year === now.getFullYear()
              ? "text-foreground ring-1 ring-foreground/30 hover:bg-accent/10"
              : "text-muted-foreground hover:bg-accent/10 hover:text-foreground"
        }`}
        onclick={() => choose(m)}>{label}</button
      >{/each}</div
  ></div
>
