<!-- A stagger of its children, in CSS: each child plays `dk-seq`
  (`Sequence.css`), writing its eased progress to `--seq-p`, its start put
  off by its place in the stagger, and reports where it stands in
  `data-seq` (before, active, done) from its animation's events. It starts
  as it comes into view and holds while out of it; the kit clock holds it
  when directed. Reduced motion shows every child settled. -->
<script lang="ts">
  import { onMount } from "svelte"
  import { pixelPrefersReducedMotion } from "@dither-ui/kit/engine/pixel.ts"
  import { animationPhase, staggerDelay } from "@dither-ui/kit/engine/sequence.ts"
  import { cssEasing, cssSteps } from "@dither-ui/kit/engine/timing.ts"
  import { latestEntry } from "@dither-ui/kit/engine/visibility.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { SequenceProps } from "./props"
  import "@dither-ui/kit/engine/Sequence.css"

  let {
    stagger = 0.06,
    from = "start",
    duration = 0.5,
    easing,
    loop = 1,
    yoyo = false,
    delay = 0,
    paused = false,
    restartOnView = false,
    frameRate = 0,
    restartKey,
    onComplete,
    as = "div",
    class: className,
    children,
  }: SequenceProps = $props()

  let root: HTMLElement | undefined = $state()
  let started = false
  let hidden = $state(false)
  let count = 0
  /** The children whose run is done, and whether the group said so. */
  let ended = new Set<Element>()
  let told = false

  const loops = $derived(Math.max(1, Math.floor(loop)))
  const ease = $derived.by(() => {
    if (frameRate > 0) return cssSteps(Math.max(1, Math.round(duration * frameRate)))
    const e = easing
    return typeof e === "string" ? e : ((e && cssEasing(e)) ?? "linear")
  })
  /** Where a child settles: an even yoyo lands back at 0. */
  const end = $derived(yoyo && loops % 2 === 0 ? 0 : 1)

  function kids(): HTMLElement[] {
    return root ? (Array.from(root.children) as HTMLElement[]) : []
  }

  function complete(): void {
    for (const child of kids()) child.setAttribute("data-seq", "done")
    onComplete?.()
  }

  /** Lay the stagger on the children as they stand, and play from 0. */
  function start(): void {
    const node = root
    if (!node) return
    const list = kids()
    count = list.length
    ended = new Set()
    told = false
    list.forEach((child, i) => {
      child.style.setProperty("--seq-delay", `${delay + staggerDelay(i, count, stagger, from)}s`)
      child.setAttribute("data-seq", "before")
    })
    // A replay: the run is dropped and set again on a fresh style, so every
    // child's animation starts over.
    node.removeAttribute("data-seq-run")
    void node.offsetWidth
    started = true
    node.setAttribute("data-seq-run", "")
    if (count === 0 || pixelPrefersReducedMotion()) complete()
  }

  /** As any child's phase turns, every child says where it stands now:
   * events come with the frame after the change, so one may arrive after
   * the moment has moved on. */
  function place(e: AnimationEvent): void {
    if (e.animationName !== "dk-seq" || (e.target as Element).parentElement !== root) return
    for (const child of kids()) {
      const phase = animationPhase(child, "dk-seq", e)
      if (!phase) continue
      child.setAttribute("data-seq", phase)
      if (phase === "done") ended.add(child)
      else ended.delete(child)
    }
    if (!told && ended.size === count) {
      told = true
      onComplete?.()
    }
  }

  onMount(() => {
    if (typeof IntersectionObserver === "undefined") {
      start() // no gate available: play on mount
      return
    }
    // The observer starts the run and gates it: out of view it holds where
    // it stands, back in view it goes on (or replays, with restartOnView).
    const io = new IntersectionObserver((entries) => {
      const visible = latestEntry(entries)?.isIntersecting ?? true
      hidden = !visible
      if (visible && (!started || restartOnView)) start()
    })
    if (root) io.observe(root)
    return () => io.disconnect()
  })
  // A new restart key rebuilds and replays: compared by value.
  // svelte-ignore state_referenced_locally
  let key = restartKey
  $effect(() => {
    if (restartKey === key) return
    key = restartKey
    start()
  })
</script>

<svelte:element
  this={as}
  bind:this={root}
  class={cn("dither-sequence", className)}
  style:--seq-dur={`${Math.max(0.001, duration)}s`}
  style:--seq-ease={ease}
  style:--seq-loops={String(loops)}
  style:--seq-dir={yoyo ? "alternate" : "normal"}
  style:--seq-end={String(end)}
  data-paused={paused || hidden ? "" : undefined}
  onanimationstart={place}
  onanimationend={place}>{@render children?.()}</svelte:element
>
