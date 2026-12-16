// A press on a panel over the frame stays the panel's: the frame under it
// (its listeners and the pointer surface's) never sees it. A listener on the
// element itself, not Svelte's delegated one, which runs at the mount's root
// (the frame), after the frame's own.
import { on } from "svelte/events"

export const holdPress = (el: HTMLElement) => on(el, "pointerdown", (e) => e.stopPropagation())
