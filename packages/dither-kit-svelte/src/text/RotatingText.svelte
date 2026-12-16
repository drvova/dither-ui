<!-- The next word every `interval`, rising in as the last rises out: the turn
  is a CSS animation (`RotatingText.css`) the kit clock holds when it is
  directed. Every word stands in the page, so the box is the widest. -->
<script lang="ts" module>
  /** The rise from one word to the next, ms (at most half a slot). */
  const RISE = 300
</script>

<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { RotatingTextProps } from "./props"
  import "@dither-ui/kit/engine/RotatingText.css"

  let { texts = ["Solid", "canvas", "dither"], interval = 2000, class: className }: RotatingTextProps = $props()

  const list = $derived(texts.length ? texts : [""])
  const every = $derived(Math.max(300, interval))
</script>

<span
  class={cn("dither-rotating", className)}
  style:--dk-n={String(list.length)}
  style:--dk-interval={`${every}ms`}
  style:--dk-fade={String(Math.min(0.5, RISE / every))}
  data-turn={list.length > 1 ? "" : undefined}
  >{#each list as word, i (i)}<span
      class="dither-rot-word inline-block"
      style:--dk-i={String(i)}
      aria-hidden={i > 0 || undefined}>{word}</span
    >{/each}</span
>
