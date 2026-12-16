// Svelte's binding of the surface loop (`@dither-ui/kit/engine/surface-loop.ts`,
// where the behaviour lives): a component hands it getters for its elements
// and into its props, and the loop follows the component's life. Nothing
// here runs while rendering on a server: the loop is made (which touches
// nothing) and everything else waits for the mount.

import { onMount, untrack } from "svelte"
import { createSurfaceLoop, type DitherSurface, type SurfaceLoopOptions } from "@dither-ui/kit/engine/surface-loop.ts"

export type DitherBackgroundOptions = Omit<SurfaceLoopOptions, "defer"> & {
  /** What forces a full restart when it changes: read every source here. */
  restart: () => unknown
  /** What `render` reads: read every source here. A held frame (static
   * mode, reduced motion, paused, a directed moment) is printed again from
   * the same moment when one of them changes; a loop running free reads
   * them every frame anyway. */
  reads: () => unknown
}

/** Whether two readings of a source are the same: a list item for item. */
function same(a: unknown, b: unknown): boolean {
  if (!Array.isArray(a) || !Array.isArray(b)) return Object.is(a, b)
  return a.length === b.length && a.every((x, i) => Object.is(x, b[i]))
}

/** Runs `fn` when what `track` reads comes to a new value, never on the
 * first run: a source told it changed to the value it had is no change. */
export function onChange(track: () => unknown, fn: () => void): void {
  let first = true
  let last: unknown
  $effect(() => {
    const now = track()
    if (first) first = false
    else if (!same(now, last)) untrack(fn)
    last = now
  })
}

export function useDitherBackground(opts: DitherBackgroundOptions): DitherSurface {
  const loop = createSurfaceLoop(opts)
  // The loop hears of a pause only when the answer changes.
  const paused = $derived(opts.paused())
  onMount(() => {
    loop.mount()
    return loop.dispose
  })
  onChange(opts.reads, () => {
    if (loop.holds()) loop.repaint()
  })
  onChange(opts.restart, loop.start)
  onChange(
    () => paused,
    () => loop.pausedChanged(paused),
  )
  return loop.surface
}
