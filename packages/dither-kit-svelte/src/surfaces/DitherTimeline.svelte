<!-- A vertical run of events: each a dithered dot on a rail, its title, time
  and body beside it. -->
<script lang="ts" module>
  import type { Attachment } from "svelte/attachments"
  import type { PixelColor } from "@dither-ui/kit/engine/pixel.ts"
  import { paintTimelineDot } from "@dither-ui/kit/engine/surface-paint.ts"

  const CELL = 2

  /** Each dot prints as its item and the size are now. */
  const dot =
    (size: number, color: PixelColor): Attachment<HTMLCanvasElement> =>
    (canvas) => {
      const ctx = canvas.getContext("2d", { willReadFrequently: true })
      if (!ctx) return
      const cells = Math.max(4, Math.round(size / CELL))
      canvas.width = cells
      canvas.height = cells
      paintTimelineDot(ctx, cells, color)
    }
</script>

<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { DitherTimelineProps } from "./props"

  let { items, dotSize = 12, class: className }: DitherTimelineProps = $props()
</script>

<ol class={cn("relative flex flex-col", className)}>
  {#each items as it, i (i)}
    <li class="relative flex gap-3 pb-5 last:pb-0">
      <div class="relative flex flex-col items-center">
        <canvas
          {@attach dot(dotSize, it.color ?? "blue")}
          aria-hidden="true"
          style={`image-rendering: pixelated; width: ${dotSize}px; height: ${dotSize}px`}
        ></canvas>{#if i < items.length - 1}<span aria-hidden="true" class="mt-1 w-px flex-1 bg-border"></span>{/if}
      </div><div class="flex-1 pt-px">
        <div class="flex items-baseline justify-between gap-2">
          <p class="text-[13px] text-foreground">{it.title}</p>{#if it.time}<span
              class="shrink-0 text-[11px] tabular-nums text-muted-foreground">{it.time}</span
            >{/if}
        </div>{#if it.body}<p class="mt-0.5 text-[12px] leading-relaxed text-muted-foreground">{it.body}</p>{/if}
      </div>
    </li>
  {/each}
</ol>
