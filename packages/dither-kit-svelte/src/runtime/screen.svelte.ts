// The print screen a subtree dithers through, the Svelte layer's: what
// `DitherScreen` provides and every pixel surface reads its threshold
// matrix from, seeded with the surface's own seed. Without a provider it is
// the Bayer matrix.

import { getContext, setContext, type Snippet } from "svelte"
import { screenMatrix, type ScreenKind } from "@dither-ui/kit/engine/pixel.ts"

/** What `DitherScreen` takes. */
export type DitherScreenProps = {
  /** @docs 'bayer' | 'line' | 'diagonal' | 'dot' | 'cross'
   * @default 'diagonal' */
  screen?: ScreenKind
  /** @docs content (every surface inside prints through the screen) */
  children?: Snippet
}

const SCREEN = Symbol("dither-screen")

/** Prints the caller's subtree through `screen`. */
export function provideScreen(screen: () => ScreenKind): void {
  setContext(SCREEN, screen)
}

/** The screen in effect where this is called: the nearest `DitherScreen`'s,
 * else none (the Bayer matrix). */
export function useScreen(): (() => ScreenKind) | null {
  return getContext<(() => ScreenKind) | undefined>(SCREEN) ?? null
}

/** The threshold matrix a surface dithers with: the screen in effect,
 * seeded by the surface's seed when it has one. */
export function useDitherMatrix(seed: () => number | undefined): () => number[][] {
  const screen = useScreen()
  const matrix = $derived(screenMatrix(screen?.() ?? "bayer", seed()))
  return () => matrix
}
