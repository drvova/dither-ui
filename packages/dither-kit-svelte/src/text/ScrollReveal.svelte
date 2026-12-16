<!-- Words that sharpen and rise into place, one after another, as the block
  rises through the page: a view timeline in CSS (`ScrollReveal.css`),
  every word shown where the browser has none and under reduced motion. -->
<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { ScrollRevealProps } from "./props"
  import "@dither-ui/kit/engine/ScrollReveal.css"

  let { text = "Words reveal as you scroll into view", class: className }: ScrollRevealProps = $props()

  const words = $derived(text.split(/(\s+)/))
</script>

<span class={cn("dk-scroll-reveal inline-block", className)} style:--dk-n={String(words.length)} aria-label={text}
  >{#each words as w, i (i)}<span aria-hidden="true" class="dither-reveal-word" style:--dk-i={String(i)}
      >{w.trim() ? w : "\u00a0"}</span
    >{/each}</span
>
