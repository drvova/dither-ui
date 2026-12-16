// An effect outside a component, for a spec that watches a store as a
// reader would: `track` runs `read` now and on every change, until disposed.
import { flushSync } from "svelte"

export function track(read: () => void): () => void {
  const dispose = $effect.root(() => {
    $effect(read)
  })
  flushSync()
  return dispose
}

/** `value` as reactive state, the way a store holds it: a part reading it
 * follows its changes. */
export function live<T extends object>(value: T): T {
  const state = $state(value)
  return state
}
