// What every page of the site shares around its own head and body, from
// the tables that own each part: the root's `data-page` marker in the
// bytes (the grounds key on it, so the first frame is the page's own), the
// stored theme on the pages that turn with it, the expect link that holds
// the first frame to the marker at the end of the body (the page
// transition's, all the stylesheet's), the speculation rules, the icons
// and the display face fetched with the HTML. The player and the cards'
// renderer are no page of the site and carry none of it. No script moves
// anything.
import { DISPLAY_FACE, pageOf, TURNS_WITH_THEME } from "@/pages/docs/heads"
import { type HeadTag, tagHtml } from "@/pages/docs/share-cards"
import { ICON_HEAD } from "./install-files"
import { PAGE_END_ID, PAGE_EXPECT, speculationRules } from "./page-reveal"
import { THEME_HEAD_SCRIPT } from "@/shared/lib/theme"

/** The shell's parts for the page at app path `path`: the root's
 * attributes, what goes ahead of the page's own head, and what closes the
 * body. `base` is the site's base path (`/` or `/dither-ui/`), `face` the
 * display face's built URL. */
export function shell(path: string, base: string, face: string): { root: string; head: string; end: string } {
  const page = pageOf(path)
  if (!page) return { root: "", head: "", end: "" }
  const asset = (href: string) => `${base}${href.replace(/^\//, "")}`
  const tags: HeadTag[] = [
    ...(TURNS_WITH_THEME[page] ? [{ tag: "script" as const, attrs: {}, text: THEME_HEAD_SCRIPT }] : []),
    { tag: "link", attrs: { ...PAGE_EXPECT } },
    { tag: "script", attrs: { type: "speculationrules" }, text: speculationRules(base) },
    ...ICON_HEAD.map((t) => (t.tag === "link" ? { ...t, attrs: { ...t.attrs, href: asset(t.attrs.href) } } : t)),
    ...(DISPLAY_FACE[page]
      ? [{ tag: "link" as const, attrs: { href: face, rel: "preload", as: "font", crossorigin: "" } }]
      : []),
  ]
  const head = tags.map(tagHtml).join("")
  return { root: `data-page="${page}"`, head, end: `<span id="${PAGE_END_ID}" hidden></span>` }
}
