<!-- Text filled with a gradient that flows along it, in CSS
  (`GradientText.css`). -->
<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { GradientTextProps } from "./props"
  import "@dither-ui/kit/engine/GradientText.css"

  let { colors = ["#358ff3", "#7CFF67", "#358ff3"], speed = 1, class: className, children }: GradientTextProps = $props()

  const bg = $derived(`linear-gradient(90deg, ${(colors.length ? colors : ["#ffffff"]).join(", ")})`)
  const dur = $derived(`${Math.max(0.2, 6 / Math.max(0.01, speed))}s`)
</script>

<span class={cn("dither-gradient-text", className)} style:background-image={bg} style:animation-duration={dur}
  >{@render children?.()}</span
>
