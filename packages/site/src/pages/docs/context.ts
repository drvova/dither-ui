// What the docs' page hands down to its packs, sections and cards: the
// section the page shows, what a section's cards tell it (the code each
// shows, which its add line names), and how a family's demos sit in their
// wells. Svelte contexts, each set and read through this one module, so
// the parts agree on one key.
import { getContext, setContext } from "svelte"

const SHOWN = Symbol("dither-docs-shown")
const KIT = Symbol("dither-docs-kit")
const FIT = Symbol("dither-docs-fit")

/** The section the docs' page shows, which it provides to every pack. */
export const provideShownSection = (shown: () => string) => setContext(SHOWN, shown)
const shownSection = (): (() => string) => getContext<(() => string) | undefined>(SHOWN) ?? (() => "")
/** Whether a section has been shown: false until the page first shows it,
 * then true for good (a deferred section, and what it loads, stays). */
export function useOpened(id: string): () => boolean {
  const shown = shownSection()
  let was = false
  return () => (was ||= shown() === id)
}

/** What a section's demos hand it: the code each shows (the return takes it
 * back, when the card goes). */
type SectionKit = { code(code: () => string): () => void }
export const provideSectionKit = (kit: SectionKit) => setContext(KIT, kit)
export const sectionKit = (): SectionKit | undefined => getContext<SectionKit | undefined>(KIT)

/** How a demo sits in its well: inset on the well's padding, or bled to its
 * top and sides (a surface demo: its first frame takes the well's top
 * corners and drops its own border, the controls under it). A family sets
 * its default with `provideDemoFit("bleed")`; a card's `fit` wins. */
export type DemoFit = "bleed" | "inset"
export const provideDemoFit = (fit: DemoFit) => setContext(FIT, fit)
export const demoFit = (): DemoFit => getContext<DemoFit | undefined>(FIT) ?? "inset"
