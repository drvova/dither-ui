// The hero's console: the print the kit makes, shown one way at a time
// under a key each, the printer's screen it prints through a key of its own,
// the mascot saying what is on screen and how to work it, and a line that
// opens any docs section by its name. One table drives the keys, their
// hints and the guide's words.
import { SCREEN_KINDS, type ScreenKind } from "@dither-ui/kit/engine/pixel.ts"

/** What the console's screen shows. */
export type View = "print" | "model"

/** Each view: its key's label, the key that picks it (with focus inside the
 * console, so a key typed anywhere else stays the reader's) and what the
 * guide says while it shows. */
export const VIEWS: readonly { id: View; label: string; key: string; guide: string }[] = [
  {
    id: "print",
    label: "Print",
    key: "p",
    guide: "The kit's poster engine, printed live. Model (m) shows the mark in 3D, Screen (s) changes how it prints.",
  },
  {
    id: "model",
    label: "Model",
    key: "m",
    guide: "The mark as a lit model, dithered cell by cell. Drag it, or use the arrows, to turn it.",
  },
]

/** The key that steps the printer's screen. */
export const SCREEN_KEY = "s"

/** The screen after `s`, in the kit's order (Bayer first), round to the first. */
export const nextScreen = (s: ScreenKind): ScreenKind =>
  SCREEN_KINDS[(SCREEN_KINDS.indexOf(s) + 1) % SCREEN_KINDS.length]

/** How long the model turns by itself once it shows (the industrial brief:
 * on cue, never a perpetual loop), then only under the reader's hand. */
export const MODEL_RUN = 4000

/** A docs section the command line can open. */
export type Openable = { id: string; label: string }

/** How many sections the line offers as it is typed. */
export const OFFERED = 6

/** The sections a typed line offers, best first: those whose name starts
 * with it, then those that hold it; none for an empty line. */
export function offered(line: string, sections: readonly Openable[]): Openable[] {
  const q = line.trim().toLowerCase()
  if (!q) return []
  const named = (s: Openable) => s.label.toLowerCase()
  const starts = sections.filter((s) => named(s).startsWith(q))
  const holds = sections.filter((s) => !named(s).startsWith(q) && named(s).includes(q))
  return [...starts, ...holds].slice(0, OFFERED)
}

/** The section a typed line opens: the one named exactly, else the best
 * it offers; case aside. */
export const sectionFor = (line: string, sections: readonly Openable[]): Openable | undefined =>
  sections.find((s) => s.label.toLowerCase() === line.trim().toLowerCase()) ?? offered(line, sections)[0]
