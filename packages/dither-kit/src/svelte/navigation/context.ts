// The context a sidebar or a rail shares with the items inside it. One key,
// so the provider and its readers agree through a shared constant.

import { getContext } from "svelte"
import type { SidebarContext } from "./props"

/** `DitherSidebar`'s and `DitherRail`'s context key: a `SidebarContext`. */
export const SIDEBAR = Symbol("dither-sidebar")

/** What the sidebar around tells its items; outside one, full labels and
 * default rows. */
export function useSidebar(): SidebarContext {
  return getContext<SidebarContext | undefined>(SIDEBAR) ?? { collapsed: () => false, compact: () => false }
}
