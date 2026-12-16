// The reader's styling system: the rewriter (the `restyle` package,
// framework free) and the reader's choice among the systems, kept
// across visits. The stored choice is read on first use in a browser, never
// while rendering on a server. Framework free: what shows the choice
// follows it through `watchStyling` (`styling-choice.ts`, its Svelte
// reading).
import { isStyling, type Styling } from "@dither-ui/restyle"
import { storage } from "@/shared/lib/storage"
import { STORAGE_KEYS } from "@/shared/config/storage"

export * from "@dither-ui/restyle"

let chosen: Styling = "tailwind"
let restored = false
/** Who hears the choice change. */
const watchers = new Set<() => void>()

function choose(next: Styling): void {
  if (next === chosen) return
  chosen = next
  for (const heard of watchers) heard()
}

/** `heard` runs whenever the choice changes; the return stops it. */
export function watchStyling(heard: () => void): () => void {
  watchers.add(heard)
  return () => void watchers.delete(heard)
}

/** Read the stored choice once: call from `onMount` where the choice shows. */
export function restoreStyling(): void {
  if (restored || typeof window === "undefined") return
  restored = true
  const v = storage.get(STORAGE_KEYS.styling)
  if (isStyling(v)) choose(v)
}

/** The reader's styling system: one choice for the docs and the Studio. */
export const styling = (): Styling => chosen

export function setStyling(next: Styling): void {
  restored = true
  choose(next)
  storage.set(STORAGE_KEYS.styling, next)
}
