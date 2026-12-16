// A watcher over the Studio's stores: a callback some time after what a
// getter reads has changed, never as it changes. History, autosave and the
// agent's mirror need every write of one turn seen once, after the code that
// made them has finished, and their echo guards depend on it. So the
// callback waits for the microtask after the first change is seen, and runs
// once for all of them.
import { untrack } from "svelte"

/** Read everything under a value, so an effect tracks all of it. */
function traverse(v: unknown, seen = new Set<unknown>()): void {
  if (!v || typeof v !== "object" || seen.has(v)) return
  seen.add(v)
  for (const key of Object.keys(v)) traverse((v as Record<string, unknown>)[key], seen)
}

/** A value as one string to compare: each of its parts by identity (an id
 * a part is given the first time, so a part put back anew reads changed),
 * and with `deep` its whole snapshot too. */
const ids = new WeakMap<object, number>()
let nextId = 0
function readOf(value: unknown, deep = false): string {
  const id = (v: unknown) =>
    v && typeof v === "object" ? `#${ids.get(v) ?? (ids.set(v, ++nextId), nextId)}` : JSON.stringify(v)
  const parts = Array.isArray(value) ? value.map(id).join(",") : id(value)
  return deep ? `${parts} ${JSON.stringify($state.snapshot(value))}` : parts
}

/** Call `changed` after what `source` reads has changed (with `deep`,
 * anything under what it returns); never for the first read. Returns the
 * stop, after which a callback still waiting does not run. A server render
 * watches nothing. */
export function watch(source: () => unknown, changed: () => void, opts: { deep?: boolean } = {}): () => void {
  if (typeof window === "undefined") return () => {}
  let live = true
  let queued = false
  // The effect's first run waits for the next flush: what changed before it
  // is told apart from the value read now.
  let first: string | null = untrack(() => readOf(source(), opts.deep))
  const dispose = $effect.root(() => {
    $effect(() => {
      const value = source()
      if (opts.deep) traverse(value)
      if (first !== null) {
        const same = untrack(() => readOf(value, opts.deep)) === first
        first = null
        if (same) return
      }
      if (queued) return
      queued = true
      queueMicrotask(() => {
        queued = false
        if (live) changed()
      })
    })
  })
  return () => {
    live = false
    dispose()
  }
}

/** A watcher over a getter, for a component: `changed` some time after the
 * value it returns has changed (with `deep`, anything under it), once for
 * every write of a turn, never for the first read (what the page kept,
 * restored as the part mounts, is that first read). Stops with the part. */
export function watching<T>(source: () => T, changed: (value: T) => void, opts: { deep?: boolean } = {}) {
  let was: T
  $effect(() => {
    was = untrack(source)
    return watch(
      source,
      () => {
        const value = untrack(source)
        if (!opts.deep && Object.is(value, was)) return
        was = value
        changed(value)
      },
      opts,
    )
  })
}
