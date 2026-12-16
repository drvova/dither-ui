<!-- A What's-inside card's strip (`inside.ts`), printed by the kit through
  the card's screen. The bridge's board runs as its card comes into view,
  then only while the reader moves the page. Decorative: what the kit
  prints is hidden from assistive technology by itself. -->
<script lang="ts" module>
  /** How long the bridge's board runs by itself as its card comes into view. */
  const BOARD_DANCE = 3000
</script>

<script lang="ts">
  import { onMount } from "svelte"
  import { DitherCircuit, DitherGradient, DitherReveal, DitherScreen } from "@dither-ui/kit"
  import { latestEntry } from "@dither-ui/kit/engine/visibility.ts"
  import { useDrive } from "./drive.svelte"
  import type { InsideCard } from "./inside"
  import { STOCK } from "./plate"

  let { card }: { card: InsideCard } = $props()
  const board = useDrive()
  let at: HTMLSpanElement | undefined
  onMount(() => {
    if (card.art !== "circuit" || typeof IntersectionObserver === "undefined") return
    const li = at?.closest("li")
    if (!li) return
    let inView = false
    const scrolled = () => inView && board.drive()
    const seen = new IntersectionObserver(
      (entries) => {
        const was = inView
        inView = !!latestEntry(entries)?.isIntersecting
        if (inView && !was) board.drive(BOARD_DANCE)
      },
      { threshold: 0.5 },
    )
    seen.observe(li)
    addEventListener("scroll", scrolled, { passive: true })
    return () => {
      seen.disconnect()
      removeEventListener("scroll", scrolled)
    }
  })
</script>

<DitherScreen screen={card.screen}
  ><DitherReveal class="inside-art" duration={0.72} easing="glide" aria-hidden="true"
    >{#if card.art === "circuit"}<DitherCircuit
        ink={card.ink}
        seed={11}
        density={1}
        pitch={3}
        paused={!board.driven}
      />{:else}<DitherGradient from={card.ink} to={STOCK} direction="down" cell={4} />{/if}</DitherReveal
  ></DitherScreen
><span bind:this={at} hidden></span>
