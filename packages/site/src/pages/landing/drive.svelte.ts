// Art that moves only on cue (the user's brief: no perpetual loops): it is
// driven for a while (`drive(ms)` keeps it moving at least that much
// longer) and settles when the cues stop. The hero's print (a run once
// the brand is home, then the pointer), the bridge's board and the
// footer's road (a dance as each comes into view, then the reader's
// scroll) run on it. Called while a component sets up: it ends with it.
import { onDestroy } from "svelte"

export function useDrive(): {
  readonly driven: boolean
  drive: (ms?: number) => void
  running: () => boolean
} {
  let driven = $state(false)
  let until = 0
  let settle = 0
  /** Keep the art moving for at least `ms` more. */
  function drive(ms = 240) {
    until = Math.max(until, performance.now() + ms)
    driven = true
    clearTimeout(settle)
    settle = window.setTimeout(() => (driven = false), until - performance.now())
  }
  onDestroy(() => clearTimeout(settle))
  return {
    get driven() {
      return driven
    },
    drive,
    /** Whether a drive is still running. */
    running: () => until > performance.now(),
  }
}
