// Where the glyphs' `<symbol>`s are, as context: what `IconSprite` provides
// and every `Icon` under it reads. Without a provider it is `null`, every
// icon drawing its own paths.

import { getContext, setContext } from "svelte"

const SPRITE = Symbol("dither-icon-sprite")

/** Hands the caller's subtree the sprite `value()` names. */
export function provideIconSprite(value: () => string | null): void {
  setContext(SPRITE, value)
}

/** The sprite in effect where this is called, read when the icon renders. */
export function useIconSprite(): () => string | null {
  return getContext<(() => string | null) | undefined>(SPRITE) ?? (() => null)
}
