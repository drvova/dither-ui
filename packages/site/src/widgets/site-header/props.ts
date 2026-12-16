// The header's props, where a page imports them (`tsc` sees no named
// export of a `.svelte` file).
import type { Snippet } from "svelte"

export type SiteHeaderProps = {
  /** The page the reader is on, so its own link reads as current. */
  current: "landing" | "docs"
  /** A page's own tools, beside the studio key. */
  tools?: Snippet
}

export type SheetHeadProps = {
  /** The close key's full name: "Close menu", "Close sections". */
  closeLabel: string
  onClose?: () => void
  /** What the sheet is, in the head's middle. */
  children?: Snippet
}
