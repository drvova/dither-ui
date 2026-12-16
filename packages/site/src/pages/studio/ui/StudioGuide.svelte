<!-- The Studio's tour (`@/pages/studio/guide`): the mascot flies, rotor
  turning, to each part of the window, lands, and says what it is for in a
  bubble beside it. A flight is a hop (the travel role): five dots trail
  the mascot along it, and the count takes its arrival with a bump, both
  keyframes timed by the stylesheet (`StudioGuide.css`), remade each hop.
  Next flies on; Skip, Done or Escape ends it and gives the focus back.
  Under reduced motion it moves straight there, its rotor still. -->
<script lang="ts">
  import { MOTION_ROLES } from "@dither-ui/kit/engine"
  import { untrack } from "svelte"
  import { type GuideStop, placeGuide } from "@/pages/studio/guide"
  import Mascot from "@/shared/ui/Mascot.svelte"
  import "./StudioGuide.css"

  type Point = { x: number; y: number }
  /** One flight: where the mascot's middle left from and lands. */
  type Hop = { from: Point; to: Point }

  /** The mascot's size, and the dots that trail its flight. */
  const MASCOT = 40
  const TRAIL = [0, 1, 2, 3, 4]

  let { open, stops, onClose }: { open: boolean; stops: GuideStop[]; onClose?: () => void } = $props()

  let at = $state(0)
  let pos = $state({ x: 0, y: 0 })
  // Not placed yet: the first spot is taken without a flight.
  let placed = $state(false)
  let flying = $state(false)
  let hop = $state<Hop | null>(null)
  let box: HTMLDivElement | undefined = $state()
  let nextKey: HTMLButtonElement | undefined = $state()
  const stop = $derived(stops[at])
  const last = $derived(at === stops.length - 1)
  const still = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false

  let landing: ReturnType<typeof setTimeout> | undefined
  let lastEnd: boolean | undefined
  async function place(fly: boolean) {
    const s = stop
    await Promise.resolve()
    const el = box
    if (!s || !el?.isConnected) return
    const view = { width: window.innerWidth, height: window.innerHeight }
    const size = { width: el.offsetWidth, height: el.offsetHeight }
    const part = s.target()?.getBoundingClientRect()
    const to = part
      ? placeGuide(part, size, view, s.end)
      : { x: Math.round((view.width - size.width) / 2), y: Math.round(view.height / 3) }
    /** The mascot's middle with the box at `at`, by the box's start or end. */
    const middle = (at: Point, end: boolean | undefined): Point => ({
      x: at.x + (end ? size.width - MASCOT / 2 : MASCOT / 2),
      y: at.y + MASCOT / 2,
    })
    const from = middle(pos, lastEnd)
    lastEnd = s.end
    flying = fly && placed && !still() && (to.x !== pos.x || to.y !== pos.y)
    if (flying) hop = { from, to: middle(to, s.end) }
    pos = to
    // It lands when the flight's transition ends, or after its longest hop at the latest.
    clearTimeout(landing)
    if (flying) landing = setTimeout(() => (flying = false), MOTION_ROLES.travel.span[1])
  }

  async function go(i: number) {
    at = i
    stops[i]?.show?.()
    await place(true)
    placed = true
    nextKey?.focus({ preventScroll: true })
  }

  let before: HTMLElement | null = null
  const close = () => onClose?.()
  function onKey(e: KeyboardEvent) {
    if (e.key !== "Escape") return
    e.preventDefault()
    close()
  }
  const onResize = () => void place(false)
  $effect(() => {
    const shown = open
    untrack(() => {
      if (shown) {
        before = document.activeElement instanceof HTMLElement ? document.activeElement : null
        placed = false
        hop = null
        void go(0)
        window.addEventListener("keydown", onKey)
        window.addEventListener("resize", onResize)
      } else {
        window.removeEventListener("keydown", onKey)
        window.removeEventListener("resize", onResize)
        flying = false
        before?.focus({ preventScroll: true })
        before = null
      }
    })
  })
  $effect(() => () => {
    clearTimeout(landing)
    window.removeEventListener("keydown", onKey)
    window.removeEventListener("resize", onResize)
  })
</script>

{#if open && stop}{@const s = stop}{#key hop}{#if hop}{#each TRAIL as i (i)}<span
          class="studio-guide-scope trail"
          aria-hidden="true"
          style:--i={i}
          style:--dk-from="{hop.from.x}px {hop.from.y}px"
          style:--dk-to="{hop.to.x}px {hop.to.y}px"
        ></span>{/each}{/if}{/key}<div
    bind:this={box}
    class="studio-guide-scope guide"
    class:is-placed={placed}
    class:is-end={s.end}
    style:transform="translate({pos.x}px, {pos.y}px)"
    role="dialog"
    aria-label="Studio tour"
    ontransitionend={(e) => e.target === e.currentTarget && (flying = false)}
  >
    <Mascot size={40} pose={flying ? "fly" : "idle"} alive={!flying} class="guide-mascot" />
    <div class="bubble">
      <p class="line" aria-live="polite">{s.line}</p>
      <div class="keys">
        <!-- Remade each hop, so it takes each arrival with its bump. -->
        {#key hop}<span class="count" class:arrive={!!hop}>{at + 1} of {stops.length}</span>{/key}{#if !last}<button
            type="button"
            class="skip"
            onclick={close}>Skip</button
          >{/if}<button
          bind:this={nextKey}
          type="button"
          class="key-chrome next"
          onclick={() => (last ? close() : void go(at + 1))}>{last ? "Done" : "Next"}</button
        >
      </div>
    </div>
  </div>{/if}
