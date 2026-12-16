<!-- A stage: one size query container, one clock. Layers inside run
  keyframes in the stage's units — "20cqw" is a fifth of this box whatever
  its size — and read the stage's moment: free-running it is this rAF loop
  (visibility gated, stop-motion capable, looping over `duration`), directed
  it is the kit clock's, so a stage seeks and exports to video like any
  surface. -->
<script lang="ts">
  import { onMount, setContext } from "svelte"
  import { directedTime, isDirected, onSeek } from "@dither-ui/kit/engine/clock.ts"
  import { type CqBox, stageFrame, stageState, stageStep, stageTime } from "@dither-ui/kit/engine/keyframes.ts"
  import { pixelPrefersReducedMotion } from "@dither-ui/kit/engine/pixel.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import { useInviewLoop } from "../runtime/in-view.svelte"
  import { STAGE } from "./context"
  import { onChange } from "../runtime/surface.svelte"
  import type { DitherStageProps, StageContext, StageSlot } from "./props"
  import "@dither-ui/kit/engine/DitherStage.css"

  let {
    duration,
    speed = 1,
    paused = false,
    frameRate = 0,
    restartKey,
    as = "div",
    class: className,
    children,
  }: DitherStageProps = $props()

  let root: HTMLElement | undefined = $state()
  // The stage's own clock, seconds (written at its frames), and the kit
  // clock's moment while it is directed: the time shown is read off them, so
  // a new speed or duration shows at once.
  let own = $state(0)
  let moment = $state<number | null>(null)
  let box = $state<CqBox>({ width: 0, height: 0 })
  let reduced = $state(false)

  let raf = 0
  let last = 0
  let elapsed = 0
  let lastFrame = -1

  const time = $derived(stageTime(own, moment, speed, duration))

  function frame(now: number): void {
    raf = 0
    if (paused || isDirected()) return
    const fps = frameRate
    const dt = stageStep(now, last, fps)
    last = now
    elapsed += dt * speed
    // Stop-motion holds the written moment between boundaries; the clock keeps counting.
    const idx = stageFrame(elapsed, fps)
    if (fps <= 0 || idx !== lastFrame) {
      lastFrame = idx
      own = elapsed
    }
    raf = requestAnimationFrame(frame)
  }

  function play(): void {
    if (isDirected()) {
      seekTo(directedTime() ?? 0)
      return
    }
    moment = null
    if (reduced || paused || raf) return
    last = 0
    lastFrame = -1
    raf = requestAnimationFrame(frame)
  }

  function stop(): void {
    if (raf) cancelAnimationFrame(raf)
    raf = 0
  }

  /** Directed: the composition's moment (looped over `duration`), no frames. */
  function seekTo(ms: number): void {
    stop()
    moment = ms
  }

  function restart(): void {
    stop()
    elapsed = 0
    own = 0
    play()
  }

  setContext<StageContext>(STAGE, { time: () => time, box: () => box, reduced: () => reduced })

  // Read before the loop below can start: a reduced stage never plays.
  onMount(() => {
    reduced = pixelPrefersReducedMotion()
  })
  useInviewLoop(() => root, play, stop)

  onMount(() => {
    const unseek = onSeek((ms) => (ms === null ? play() : seekTo(ms)))
    let ro: ResizeObserver | null = null
    const node = root
    if (node) {
      if (typeof ResizeObserver !== "undefined") {
        ro = new ResizeObserver(([entry]) => {
          if (entry) box = { width: entry.contentRect.width, height: entry.contentRect.height }
        })
        ro.observe(node)
      } else box = { width: node.clientWidth, height: node.clientHeight }
    }
    return () => {
      unseek()
      stop()
      ro?.disconnect()
    }
  })
  onChange(() => restartKey, restart)
  onChange(
    () => paused,
    () => (paused ? stop() : play()),
  )

  const dataState = $derived(stageState(reduced, paused, moment !== null))
  const style = $derived(
    `container-type: size; container-name: stage; --cq-w: ${Math.round(box.width)}; --cq-h: ${Math.round(box.height)}`,
  )
  const scope: StageSlot = {
    get time() {
      return time
    },
    get width() {
      return box.width
    },
    get height() {
      return box.height
    },
  }
</script>

<svelte:element
  this={as}
  bind:this={root}
  class={cn("dither-stage", className)}
  {style}
  data-stage={dataState}
  data-stage-time={time.toFixed(2)}
>
  {@render children?.(scope)}
</svelte:element>
