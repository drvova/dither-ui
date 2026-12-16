<!-- The text with two offset ghosts that glitch across it, in CSS
  (`GlitchText.css`). -->
<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { GlitchTextProps } from "./props"
  import "@dither-ui/kit/engine/GlitchText.css"

  let { text = "GLITCH", speed = 1, class: className }: GlitchTextProps = $props()

  const dur = $derived(`${Math.max(0.3, 2.5 / Math.max(0.01, speed))}s`)
</script>

<span class={cn("dither-glitch", className)} data-text={text} style:--dither-glitch-dur={dur}>{text}</span>
