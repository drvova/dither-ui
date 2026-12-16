<!-- Letters that rise into place one after another, in CSS
  (`SplitText.css`); a new text or `replayToken` makes the line anew, so it
  enters again. -->
<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { SplitTextProps } from "./props"
  import "@dither-ui/kit/engine/SplitText.css"

  let { text = "Split text", stagger = 40, duration = 600, replayToken, class: className }: SplitTextProps = $props()

  const chars = $derived([...text])
  // A key that changes on replay so the enter animation runs again.
  const runKey = $derived(`${text}-${replayToken ?? 0}`)
</script>

{#key runKey}<span class={cn("inline-block", className)} aria-label={text}
    >{#each chars as ch, i (i)}<span
        aria-hidden="true"
        class="dither-split-char"
        style:animation-delay={`${i * stagger}ms`}
        style:animation-duration={`${duration}ms`}>{ch === " " ? "\u00a0" : ch}</span
      >{/each}</span
  >{/key}
