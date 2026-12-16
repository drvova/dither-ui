<!-- Text a sheen sweeps across, in CSS (`ShinyText.css`); `disabled` holds
  the sweep. -->
<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { ShinyTextProps } from "./props"
  import "@dither-ui/kit/engine/ShinyText.css"

  let { speed = 1, disabled = false, class: className, children }: ShinyTextProps = $props()

  const dur = $derived(`${Math.max(0.4, 5 / Math.max(0.01, speed))}s`)
</script>

<span
  class={cn("dither-shiny-text", className)}
  style:animation-duration={dur}
  style:animation-play-state={disabled ? "paused" : "running"}>{@render children?.()}</span
>
