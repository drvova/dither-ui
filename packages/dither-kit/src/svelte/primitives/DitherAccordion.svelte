<!-- A stack of disclosures, one open (`single`) or any (`multiple`), each
  panel edged by the kit's dithered rail. -->
<script lang="ts">
  import type { PixelColor } from "../../engine/pixel.ts"
  import { paintRail } from "../../engine/rail.ts"
  import { cn } from "../../tailwind/lib.ts"
  import type { DitherAccordionProps } from "./props"

  let { items, modelValue, type = "single", color = "blue", onUpdateModelValue, slots }: DitherAccordionProps = $props()

  const uid = $props.id()
  const id = `dither-accordion-${uid}`
  const rails: HTMLCanvasElement[] = $state([])

  function isOpen(value: string): boolean {
    return Array.isArray(modelValue) ? modelValue.includes(value) : modelValue === value
  }

  function toggle(value: string) {
    if (type === "single") {
      onUpdateModelValue?.(isOpen(value) ? "" : value)
      return
    }
    const open = Array.isArray(modelValue) ? modelValue : modelValue ? [modelValue] : []
    onUpdateModelValue?.(isOpen(value) ? open.filter((v) => v !== value) : [...open, value])
  }

  function paintAll() {
    for (const canvas of rails) if (canvas) paintRail(canvas, color)
  }

  // Each rail is painted on the frame after it mounts and again whenever
  // its box changes: an item that arrives later (a new list) paints too.
  function rail(canvas: HTMLCanvasElement) {
    const frame = requestAnimationFrame(() => paintRail(canvas, color))
    const observer =
      typeof ResizeObserver === "undefined" ? null : new ResizeObserver(() => paintRail(canvas, color))
    observer?.observe(canvas)
    return () => {
      cancelAnimationFrame(frame)
      observer?.disconnect()
    }
  }
  // A new colour repaints; the first is painted on the frame after mount.
  // svelte-ignore state_referenced_locally
  let painted: PixelColor = color
  $effect(() => {
    if (color === painted) return
    painted = color
    paintAll()
  })
</script>

<div>{#each items as item, i (item)}<div class="border-t border-border/40 first:border-t-0"><button
        type="button"
        aria-expanded={isOpen(item.value)}
        aria-controls={`${id}-${i}`}
        class="flex w-full items-center justify-between gap-2 py-2 text-left text-[13px] text-foreground transition-colors focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none"
        onclick={() => toggle(item.value)}
      ><span>{item.title}</span><span
          aria-hidden="true"
          class={cn(
            "text-muted-foreground transition-transform duration-200 motion-reduce:transition-none",
            isOpen(item.value) ? "rotate-90" : "",
          )}
        >
          ›
        </span></button><div
        id={`${id}-${i}`}
        inert={!isOpen(item.value)}
        class="grid transition-[grid-template-rows] duration-200 motion-reduce:transition-none"
        style:grid-template-rows={isOpen(item.value) ? "1fr" : "0fr"}
      ><div class="overflow-hidden"><div class="flex gap-3 pt-1 pb-2"><div class="relative w-[2px] self-stretch"><canvas
                bind:this={rails[i]}
                {@attach rail}
                aria-hidden="true"
                class="absolute inset-0 h-full w-full"
                style:image-rendering="pixelated"
              ></canvas></div><div class="min-w-0 flex-1 text-[13px] leading-relaxed text-muted-foreground">{@render slots?.[item.value]?.()}</div></div></div></div></div>{/each}</div>
