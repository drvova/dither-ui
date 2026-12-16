<!-- Single-select listbox with roving focus (the WAI-ARIA keyboard
  contract): arrows move, Home/End jump, Enter/Space select, the active
  option carries `aria-activedescendant`. Calls `onSelect` on commit so
  click and keyboard converge. -->
<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { ListBoxProps } from "./props"

  let {
    options = [],
    value,
    disabled = false,
    class: className,
    onUpdateModelValue,
    onSelect,
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledby,
  }: ListBoxProps = $props()

  let active = $state(-1)
  const uid = $props.id()
  const rootId = `dk-listbox-${uid}`

  const optionId = (i: number): string => `${rootId}-opt-${i}`

  function choose(i: number) {
    const option = options[i]
    if (option === undefined) return
    active = i
    onUpdateModelValue?.(option)
    onSelect?.(option)
  }

  function onKeydown(e: KeyboardEvent) {
    if (options.length === 0) return
    if (e.key === "ArrowDown") {
      e.preventDefault()
      active = Math.min(options.length - 1, active + 1)
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      active = Math.max(0, active - 1)
    } else if (e.key === "Home") {
      e.preventDefault()
      active = 0
    } else if (e.key === "End") {
      e.preventDefault()
      active = options.length - 1
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault()
      if (active >= 0) choose(active)
    }
  }

  const describedBy = $derived(active >= 0 ? optionId(active) : undefined)
</script>

<ul
  role="listbox"
  aria-label={ariaLabel}
  aria-labelledby={ariaLabelledby}
  aria-activedescendant={describedBy}
  aria-disabled={disabled || undefined}
  tabindex={disabled ? -1 : 0}
  class={cn(
    "grid max-h-56 w-full overflow-auto rounded-md border border-border bg-background/60 p-1 outline-none focus-visible:border-ring",
    disabled && "pointer-events-none opacity-40",
    className,
  )}
  onkeydown={onKeydown}
  >{#each options as option, i (i)}<!-- svelte-ignore a11y_click_events_have_key_events --><li
      id={optionId(i)}
      role="option"
      aria-selected={option === value}
      class={`cursor-pointer rounded px-2.5 py-1.5 text-[13px] transition-colors motion-reduce:transition-none ${
        option === value
          ? "bg-accent/15 text-foreground"
          : i === active
            ? "bg-accent/10 text-foreground"
            : "text-muted-foreground hover:text-foreground"
      }`}
      onmousemove={() => (active = i)}
      onclick={() => choose(i)}
    >{option}</li
    >{/each}</ul
>
