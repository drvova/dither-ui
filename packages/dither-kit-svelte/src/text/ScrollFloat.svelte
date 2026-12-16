<!-- Letters that float up into place as the line rises through the page,
  each a little after the one before: a view timeline in CSS
  (`ScrollFloat.css`), every letter in place where the browser has none and
  under reduced motion. -->
<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { ScrollFloatProps } from "./props"
  import "@dither-ui/kit/engine/ScrollFloat.css"

  let { text = "Scroll float", amount = 1, class: className }: ScrollFloatProps = $props()

  const chars = $derived([...text])
</script>

<span
  class={cn("dk-scroll-float inline-block", className)}
  style:--dk-n={String(chars.length)}
  style:--dk-float={`${0.7 * amount}em`}
  aria-label={text}
  >{#each chars as ch, i (i)}<span aria-hidden="true" class="dither-float-char" style:--dk-i={String(i)}>{ch}</span
    >{/each}</span
>
