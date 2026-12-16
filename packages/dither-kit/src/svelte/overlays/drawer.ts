// The nested-drawer channel: a drawer tells the drawer it opened from (or
// an app-level DitherDrawerIndent) to push back while it is open.

import { getContext, setContext } from "svelte"
import type { DrawerChannel } from "./props"

const KEY = Symbol("dither-drawer")

/** The channel of the drawer (or indent) around this one, if any. */
export const useDrawerChannel = (): DrawerChannel | null => getContext<DrawerChannel | undefined>(KEY) ?? null

/** Hands `channel` to every drawer opened inside this component. */
export const provideDrawerChannel = (channel: DrawerChannel): void => void setContext(KEY, channel)
