<!-- `count` rings of `color` that swell out from the centre in turn, one
  full swell every `duration` seconds. -->
<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { MagicRingsProps } from "./props"
  import "@dither-ui/kit/engine/MagicRings.css"

  let { color = "#7CFF67", count = 4, duration = 3, class: className, children }: MagicRingsProps = $props()

  const rings = $derived(Math.max(1, Math.round(count)))
</script>

<div class={cn("relative grid place-items-center overflow-hidden", className)}>{@render children?.()}{#each Array.from({ length: rings }, (_, n) => n + 1) as i (i)}<span
      class="dither-ring pointer-events-none absolute rounded-full"
      style:border-color={color}
      style:animation-duration={`${duration}s`}
      style:animation-delay={`${-((i - 1) * duration) / rings}s`}
      aria-hidden="true"
    ></span>{/each}</div>
