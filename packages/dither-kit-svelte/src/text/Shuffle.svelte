<!-- Letters that shuffle in from scattered places, one after another, in
  CSS (`Shuffle.css`); a new text or `replayToken` makes the line anew, so it
  shuffles in again. -->
<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import { shuffleSeed } from "@dither-ui/kit/engine/text-motion.ts"
  import type { ShuffleProps } from "./props"
  import "@dither-ui/kit/engine/Shuffle.css"

  let { text = "Shuffle in", stagger = 55, duration = 650, replayToken, class: className }: ShuffleProps = $props()

  const chars = $derived(
    [...text].map((ch, i) => ({
      ch: ch === " " ? "\u00a0" : ch,
      dx: (shuffleSeed(i, 1) - 0.5) * 2, // -1..1 em
      dy: (shuffleSeed(i, 2) - 0.5) * 1.4,
      rot: (shuffleSeed(i, 3) - 0.5) * 40,
    })),
  )
  const runKey = $derived(`${text}-${replayToken ?? 0}`)
</script>

{#key runKey}<span class={cn("inline-block", className)} aria-label={text}
    >{#each chars as c, i (i)}<span
        aria-hidden="true"
        class="dither-shuffle-char"
        style:animation-delay={`${i * stagger}ms`}
        style:animation-duration={`${duration}ms`}
        style:--dx={`${c.dx}em`}
        style:--dy={`${c.dy}em`}
        style:--rot={`${c.rot}deg`}>{c.ch}</span
      >{/each}</span
  >{/key}
