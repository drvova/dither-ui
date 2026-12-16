<!-- A word printed as ASCII art: rasterised to an offscreen canvas, its
  coverage mapped to a ramp of glyphs. Client-only (canvas), SSR-safe. -->
<script lang="ts">
  import { asciiArt } from "@dither-ui/kit/engine/text-format.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { AsciiTextProps } from "./props"
  import "@dither-ui/kit/engine/AsciiText.css"

  let { text = "DITHER", cols = 64, class: className }: AsciiTextProps = $props()
  let art = $state("")

  // Rasterise the word to an offscreen canvas, then map coverage to an ASCII
  // ramp — a static, on-brand ASCII render.
  function build(text: string, columns: number) {
    const out = asciiArt(text, columns)
    if (out !== null) art = out
  }

  // Built in the browser once mounted, and again on a new text or width.
  $effect(() => build(text, cols))
</script>

<pre class={cn("dither-ascii font-mono leading-[0.85] text-[7px]", className)} aria-label={text}>{art}</pre>
