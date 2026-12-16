// The frames a reel may cut to: the player provides its document's; the
// Studio falls back to the editor's.
import { getContext, setContext } from "svelte"
import type { Artboard } from "@/entities/artboard"

const REEL_POOL = Symbol("reel-pool")

/** Hand the reels under this component their frames. */
export const provideReelPool = (frames: () => Artboard[]): void => void setContext(REEL_POOL, frames)

/** The frames provided over this component, or null. */
export const reelPool = (): (() => Artboard[]) | null => getContext<(() => Artboard[]) | undefined>(REEL_POOL) ?? null
