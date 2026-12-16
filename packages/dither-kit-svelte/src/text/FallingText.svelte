<!-- Letters that fall into place one after another, in CSS
  (`FallingText.css`); a new text or `replayToken` makes the line anew, so it
  falls again. -->
<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { FallingTextProps } from "./props"
  import "@dither-ui/kit/engine/FallingText.css"

  let { text = "Falling text", stagger = 45, duration = 700, replayToken, class: className }: FallingTextProps =
    $props()

  const chars = $derived([...text])
  const runKey = $derived(`${text}-${replayToken ?? 0}`)
</script>

{#key runKey}<span class={cn("inline-block", className)} aria-label={text}
    >{#each chars as ch, i (i)}<span
        aria-hidden="true"
        class="dither-fall-char"
        style:animation-delay={`${i * stagger}ms`}
        style:animation-duration={`${duration}ms`}>{ch === " " ? "\u00a0" : ch}</span
      >{/each}</span
  >{/key}
