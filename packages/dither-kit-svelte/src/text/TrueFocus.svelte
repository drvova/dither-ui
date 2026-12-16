<!-- One word in focus at a time, the next every `interval`: the turn is a
  CSS animation (`TrueFocus.css`) the kit clock holds when it is directed. -->
<script lang="ts" module>
  /** The crossfade from one word to the next, ms (at most half a slot). */
  const FADE = 500
</script>

<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { TrueFocusProps } from "./props"
  import "@dither-ui/kit/engine/TrueFocus.css"

  let { text = "True focus mode", interval = 1400, blur = 5, class: className }: TrueFocusProps = $props()

  const words = $derived(text.split(/\s+/).filter(Boolean))
  const every = $derived(Math.max(300, interval))
</script>

<span
  class={cn("dk-true-focus inline-flex flex-wrap gap-x-[0.35em] gap-y-1", className)}
  style:--dk-n={String(Math.max(1, words.length))}
  style:--dk-interval={`${every}ms`}
  style:--dk-fade={String(Math.min(0.5, FADE / every))}
  style:--dk-blur={`${blur}px`}
  data-turn={words.length > 1 ? "" : undefined}
  aria-label={text}
  >{#each words as w, i (i)}<span aria-hidden="true" class="dk-true-focus-word inline-block" style:--dk-i={String(i)}
      >{w}</span
    >{/each}</span
>
