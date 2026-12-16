// What the docs' section lists share (the rail, the sections sheet, "On
// this page"): a section's address, where a list stands, and the parts of
// the section in view, read off its DOM. Framework free.
import type { IconName } from "@dither-ui/kit"
import { GROUPS } from "@/pages/docs/groups"
import { routePath } from "@/shared/lib/routes"

/** A section's address: the deep link every nav link carries and the URL
 * a section's page lives at. */
export const docsUrl = (id: string) => routePath(`/docs/${id}`)

/** Where a docs list stands: the rail beside the content (a pointer's 25px
 * targets at a 27px pitch) or the sections sheet (a finger's, at the
 * menu's reading size). */
export type NavPlace = "rail" | "sheet"
export const NAV_LINK: Record<NavPlace, string> = { rail: "py-1 text-[11px]", sheet: "py-2 text-[15px]" }
/** A group's heading sticks to the top of its list while its sections
 * scroll under it (the landmark in a long list). The list's top room lives
 * here, not on the scroller, since a sticky heading sticks at the
 * scroller's content edge and its padding would show the list above it.
 * In the rail the heading lies on the page's ground, unseen; in the sheet
 * each group is a band of the menu's (a step of the ink toward the ground,
 * seamed into the one above through the Bayer matrix) and its heading
 * sticks on the band's own fill. */
export const NAV_PLACE: Record<NavPlace, { top: string; head: string }> = {
  rail: { top: "pt-10", head: "bg-background" },
  sheet: { top: "", head: "" },
}

/** Each group under its glyph (the landing's family glyphs). */
export const GROUP_ICON: Record<string, IconName> = {
  Overview: "Home",
  Primitives: "Box",
  Typography: "Type",
  Handbook: "Book",
  Examples: "Layout",
  Components: "Grid",
  Backgrounds: "Image",
  Text: "Sparkles",
  Animations: "Pulse",
  Utils: "Palette",
}

/** The title of the group a section is in. */
export const groupTitleOf = (id: string) => GROUPS.find((g) => g.items.some((i) => i.id === id))?.title

/** A part of the section in view (its heading, a gallery heading, its API
 * table), read from its DOM: what "On this page" lists. */
export type PagePart = { label: string; el: HTMLElement }

/** The parts of section `id` as its page holds them: its heading, each
 * gallery heading and its props table (headings inside a preview are the
 * demo's, not the section's). */
export function partsOf(id: string): PagePart[] {
  const section = id ? document.getElementById(id) : null
  if (!section) return []
  return [...section.querySelectorAll<HTMLElement>("h2, h3, table")]
    .filter((el) => !el.closest("[data-demo-card]"))
    .map((el) => (el.tagName === "TABLE" ? { label: "API", el } : { label: el.textContent?.trim() ?? "", el }))
}

/** Scroll the page to a part, under the header. */
export function goTo(el: HTMLElement) {
  const smooth = matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"
  window.scrollTo({ top: window.scrollY + el.getBoundingClientRect().top - 88, behavior: smooth })
}

/** The sections sheet's id: the header key's `aria-controls` names it. */
export const SHEET_ID = "docs-sheet"

/** The docs' dark ground (`:root.dark[data-page="docs"]` in the site's
 * stylesheet): the browser chrome's colour until the page has painted and
 * the theme's switch (`DocsSwitches`) reads the ground as computed. */
export const DOCS_GROUND = "#101214"
