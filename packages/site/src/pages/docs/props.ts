// The docs' parts' props, where a pack imports them (`tsc` sees no named
// export of a `.svelte` file).
import type { Snippet } from "svelte"
import type { SectionId } from "./groups"
import type { DemoFit } from "./context"

export type DocSectionProps = {
  id: SectionId
  /** The hook of the section's own stylesheet (`<kebab-name>-scope`). */
  class?: string
  /** The heading's row, around the heading: a link or a figure beside it. */
  head?: Snippet<[Snippet]>
  /** Render the contents only once the section has been shown: for a pack
   * whose sections are heavy (charts, galleries, whole screens), so a page
   * never holds its siblings' demos hidden. */
  defer?: boolean
  children?: Snippet
}

export type DemoCardProps = { code: string; fit?: DemoFit; children?: Snippet }
