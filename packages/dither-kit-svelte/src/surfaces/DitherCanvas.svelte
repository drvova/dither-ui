<!-- Work-surface backdrop — the dotted or ruled field a dashboard sits on.
  Pure CSS: the pattern inks with the border token and stays behind content. -->
<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { DitherCanvasProps } from "./props"

  let { pattern = "dots", cell = 16, class: className, children }: DitherCanvasProps = $props()

  const layer = $derived.by(() => {
    const c = `${cell}px`
    if (pattern === "dots") return `background-image: radial-gradient(var(--border) 1px, transparent 1px); background-size: ${c} ${c}`
    if (pattern === "grid")
      return `background-image: linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px); background-size: ${c} ${c}`
    return undefined
  })
</script>

<div class={cn("relative min-h-0 overflow-auto bg-background/40", className)}>
  <div aria-hidden="true" class="pointer-events-none absolute inset-0 opacity-40" style={layer}></div><div
    class="relative">{@render children?.()}</div>
</div>
