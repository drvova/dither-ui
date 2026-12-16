// The kit clock's moment for a component that changes on a cadence (a word
// every interval, a letter every few ms, a drift, a rise), Svelte's binding
// of the Solid layer's `createKitTime`: one reactive ms it derives what it
// shows from. Free-running it is the component's own run from its mount,
// advanced by animation frames while its host is in view (`useInviewLoop`):
// a frame steps at most `MAX_STEP`, so a wake after a hidden tab moves on
// instead of jumping, and under reduced motion (unless the caller runs
// through it) it stands at 0. Directed (`engine/clock.ts`) it is the
// directed moment, and no frame is asked; released, the run goes on from
// where it stood.

import { onMount } from "svelte"
import { directedTime, isDirected, onSeek } from "@dither-ui/kit/engine/clock.ts"
import { pixelPrefersReducedMotion } from "@dither-ui/kit/engine/pixel.ts"
import { useInviewLoop } from "./in-view.svelte"

/** The longest step one frame takes, ms. */
const MAX_STEP = 100

export type KitTime = {
  /** The moment, ms: the run's own, or the directed one. */
  readonly time: number
  /** True while frames advance the run (in view, free-running). */
  readonly running: boolean
}

/** `hold`: the run stands at 0 under reduced motion; `run`: the caller's
 * motion stays calm by itself (a crossfade), so the run goes on. */
export type ReducedMotion = "hold" | "run"

export function useKitTime(
  host: () => HTMLElement | SVGElement | null | undefined,
  reduced: ReducedMotion = "hold",
): KitTime {
  let time = $state(directedTime() ?? 0)
  let running = $state(false)
  let own = 0
  let last = 0
  let raf = 0
  let inView = false

  function frame(now: number) {
    raf = requestAnimationFrame(frame)
    if (last) own += Math.min(MAX_STEP, Math.max(0, now - last))
    last = now
    time = own
  }
  function start() {
    if (raf || !inView || isDirected() || (reduced === "hold" && pixelPrefersReducedMotion())) return
    last = 0
    raf = requestAnimationFrame(frame)
    running = true
  }
  function stop() {
    if (raf) cancelAnimationFrame(raf)
    raf = 0
    running = false
  }

  onMount(() =>
    onSeek((ms) => {
      if (ms === null) {
        time = own
        start()
      } else {
        stop()
        time = ms
      }
    }),
  )
  useInviewLoop(
    host,
    () => {
      inView = true
      start()
    },
    () => {
      inView = false
      stop()
    },
  )
  return {
    get time() {
      return time
    },
    get running() {
      return running
    },
  }
}
