<!-- Hover-magnifying dock: the item under the pointer (or the focus) swells
  and its neighbours on either side swell less, by a gaussian falloff of
  `range` sampled at their places, and all settle when it leaves: CSS
  `:hover` and `:has()` over the scales worked out here (`Dock.css`).
  Reduced motion keeps the row still and marks hover by color alone. -->
<script lang="ts">
  import { dockScale } from "@dither-ui/kit/engine/effect-motion.ts"
  import { cssColor } from "@dither-ui/kit/engine/palette.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { DockProps } from "./props"
  import "@dither-ui/kit/engine/Dock.css"

  let { items, magnify = 1.7, range = 80, class: className, onSelect }: DockProps = $props()

  /** The swell `places` pitches from the pointer's item. */
  const scale = (places: number) => String(dockScale(places, magnify, range))
</script>

<div
  class={cn("inline-flex items-end gap-1.5 rounded-xl border border-border/60 bg-background/60 px-2 py-1.5", className)}
  style:--dk-dock-0={scale(0)}
  style:--dk-dock-1={scale(1)}
  style:--dk-dock-2={scale(2)}
  role="group"
  aria-label="Dock"
>{#each items as it (it)}<button
      type="button"
      aria-label={it.label}
      title={it.label}
      class="dk-dock-item grid size-9 origin-bottom place-items-center rounded-lg border border-border/60 bg-card/60 hover:bg-card"
      onclick={() => onSelect?.(it.value)}
      ><span aria-hidden="true" class="size-2 rounded-[2px]" style:background={cssColor(it.color ?? "blue")}></span></button
    >{/each}</div>
