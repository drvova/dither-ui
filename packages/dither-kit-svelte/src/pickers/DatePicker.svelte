<!-- Date field and calendar popover: the field shows the ISO value in a
  human format, the calendar opens on a click (Enter or Space from the
  keyboard) with focus on its day, a pick closes, Escape and a press
  outside dismiss; a pick or Escape hands focus back to the field. -->
<script lang="ts">
  import { humanDate } from "@dither-ui/kit/engine/calendar.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import ClickOutside from "../primitives/ClickOutside.svelte"
  import Icon from "../primitives/Icon.svelte"
  import Calendar from "./Calendar.svelte"
  import type { DatePickerProps } from "./props"

  let {
    modelValue,
    placeholder = "YYYY-MM-DD",
    min,
    max,
    disabled = false,
    class: className,
    onUpdateModelValue,
    onSelect,
  }: DatePickerProps = $props()

  let open = $state(false)
  let trigger: HTMLButtonElement | undefined
  let panel = $state<HTMLDivElement>()
  /** Open, and focus the calendar's day (the picked one, else today). */
  function show() {
    open = true
    queueMicrotask(() =>
      (panel?.querySelector<HTMLElement>('[tabindex="0"]') ?? panel?.querySelector("button"))?.focus(),
    )
  }
  /** Close; from the keyboard's Escape or a pick, focus goes back to the field. */
  function close(back: boolean) {
    open = false
    if (back) trigger?.focus()
  }

  const human = $derived(humanDate(modelValue ?? ""))

  function picked(value: string) {
    onSelect?.(value)
    close(true)
  }
</script>

<ClickOutside enabled={open} onOutside={() => close(false)}
  ><!-- svelte-ignore a11y_no_static_element_interactions --><div
    class={cn("relative", className)}
    onkeydown={(e) => {
      if (e.key !== "Escape") return
      e.stopPropagation()
      close(open)
    }}
    ><button
      bind:this={trigger}
      type="button"
      {disabled}
      aria-haspopup="dialog"
      aria-expanded={open}
      class="flex min-h-10 w-full items-center gap-2 rounded-md border border-border bg-background/60 px-3 py-2 text-left font-mono text-[13px] text-foreground outline-none transition-[border-color,box-shadow] placeholder:text-placeholder hover:border-foreground/25 focus-visible:border-ring disabled:pointer-events-none disabled:opacity-40 motion-reduce:transition-none"
      onclick={() => (open ? close(false) : show())}
      ><span class={cn("flex-1", !modelValue && "text-muted-foreground")}>{human || placeholder}</span><Icon
        name="Calendar"
        size={14}
        class="shrink-0 text-muted-foreground"
      /></button
    >{#if open}<div
        bind:this={panel}
        role="dialog"
        aria-label="Pick a date"
        class="absolute left-0 top-full z-30 mt-1 shadow-lg"
        ><Calendar
          {modelValue}
          {min}
          {max}
          onUpdateModelValue={(v: string) => onUpdateModelValue?.(v)}
          onSelect={picked}
        /></div
      >{/if}</div
  ></ClickOutside
>
