<!-- One color as a pickable chip: a real button with the color in its
  accessible name, selected state ring, keyboard focus ring. Pure display
  when no `onSelect` listener is wired. -->
<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { ColorSwatchProps } from "./props"

  let {
    color = "#5227FF",
    label,
    selected,
    size = 24,
    disabled = false,
    class: className,
    onSelect,
    onclick,
    ...rest
  }: ColorSwatchProps = $props()

  const name = $derived(label ?? color)
</script>

<button
  {...rest}
  type="button"
  aria-label={`Select ${name}`}
  aria-pressed={selected}
  {disabled}
  style="background: {color}; width: {size}px; height: {size}px"
  class={cn(
    "rounded-md border border-border/60 transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-40 motion-reduce:transition-none motion-reduce:hover:scale-100",
    selected && "ring-2 ring-accent/70 ring-offset-2 ring-offset-background",
    className,
  )}
  onclick={(e) => {
    // Its own listener, before any `onclick` handed in with the rest.
    onSelect?.(color)
    onclick?.(e)
  }}
></button>
