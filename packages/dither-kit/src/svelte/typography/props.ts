// The typography family's props: what a reader imports beside the
// components (`tsc` sees no named export of a `.svelte` file).

import type { Snippet } from "svelte"

export type Level = "1" | "2" | "3" | "4" | "5" | "6"

export type BlockquoteProps = { class?: string; children?: Snippet }

export type HeadingProps = {
  /** Its place in the page's outline: h1 to h6.
   * @docs 1 | 2 | 3 | 4 | 5 | 6
   * @default 2 */
  level?: Level
  /** The step of the scale it is drawn at, when that is not its level's (a
   * card's title under a section's h2: level 3, drawn at 4).
   * @docs 1 | 2 | 3 | 4 | 5 | 6
   * @default level */
  size?: Level
  class?: string
  /** @docs content */
  children?: Snippet
}
