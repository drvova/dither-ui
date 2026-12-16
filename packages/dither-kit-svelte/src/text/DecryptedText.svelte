<!-- Letters that run through glyphs and settle left to right, in CSS: each
  letter a column of its glyphs that steps up a row a frame
  (`DecryptedText.css`), so the kit clock holds it when directed. On
  `view` the text waits masked until it is seen; on `hover` it rests
  whole and runs while the pointer is on it. Reduced motion shows it whole. -->
<script lang="ts">
  import { onMount } from "svelte"
  import { pixelPrefersReducedMotion } from "@dither-ui/kit/engine/pixel.ts"
  import { latestEntry } from "@dither-ui/kit/engine/visibility.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import { DECRYPT_CHARS, DECRYPT_FRAME, glyphColumn } from "@dither-ui/kit/engine/text-motion.ts"
  import type { DecryptedTextProps } from "./props"
  import "@dither-ui/kit/engine/DecryptedText.css"

  let { text = "DECRYPTED", speed = 1, trigger = "view", chars = DECRYPT_CHARS, class: className }: DecryptedTextProps =
    $props()

  let phase = $state<"masked" | "run">("masked")
  let el: HTMLSpanElement | undefined = $state()

  /** Frames between one letter settling and the next. */
  const every = $derived(Math.max(1, Math.round(3 / Math.max(0.1, speed))))
  const letters = $derived([...text])

  onMount(() => {
    if (trigger === "hover" || pixelPrefersReducedMotion()) return
    if (typeof IntersectionObserver === "undefined") return void (phase = "run")
    const io = new IntersectionObserver((entries) => {
      if (!latestEntry(entries)?.isIntersecting) return
      phase = "run"
      io.disconnect()
    })
    if (el) io.observe(el)
    return () => io.disconnect()
  })
</script>

<span
  bind:this={el}
  class={cn("dk-decrypt inline-block whitespace-pre font-mono", className)}
  data-decrypt={trigger === "hover" ? "hover" : phase}
  aria-label={text}
  >{#each letters as letter, i (i)}{@const frames = (i + 1) * every}{#if letter === " "}<span aria-hidden="true"
        >{" "}</span
      >{:else}<span
        aria-hidden="true"
        class="dk-decrypt-cell"
        style:--dk-rows={String(frames + 1)}
        style:--dk-dur={`${(frames + 1) * DECRYPT_FRAME}ms`}
        ><span class="dk-decrypt-column">{glyphColumn(chars, letter, i, frames)}</span></span
      >{/if}{/each}</span
>
