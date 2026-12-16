// The docs' heads, from the one head table (`heads.ts`): the docs' own head
// and each section's (`sectionTags`, the head its page and the section
// manifest carry), and the head the docs' page renders as the reader goes
// from section to section. The landing's and the missing page's heads, and
// the rules every head keeps, are `heads.spec.ts`'s.
import { cleanup, render } from "@testing-library/svelte"
import { afterEach, describe, expect, it } from "vitest"
import { sectionsManifest } from "@/pages/docs/crawler-files"
import { SECTIONS } from "@/pages/docs/groups"
import { BREADCRUMB_ID, pageTags, type SitePage } from "@/pages/docs/heads"
import PageHead from "@/pages/docs/PageHead.svelte"
import { docsBreadcrumb, docsMeta, SITE_URL } from "@/pages/docs/seo"
import { type HeadTag, ROUTE_CARDS, sectionTags, shareCards, shareTags, tagHtml } from "@/pages/docs/share-cards"
import { ROUTE_TITLES } from "@/shared/config/titles"

/** A value with its keys in order, whatever order it was written in. */
const ordered = (v: unknown): unknown =>
  Array.isArray(v)
    ? v.map(ordered)
    : v && typeof v === "object"
      ? Object.fromEntries(
          Object.entries(v)
            .sort(([a], [b]) => (a < b ? -1 : 1))
            .map(([k, x]) => [k, ordered(x)]),
        )
      : v
/** A head tag as one comparable line; structured data by its value. */
const line = (tag: string, attrs: Record<string, string>, text = "") =>
  tag === "script"
    ? `script ${JSON.stringify(ordered(JSON.parse(text)))}`
    : `${tag} ${Object.entries(attrs)
        .sort(([a], [b]) => (a < b ? -1 : 1))
        .map(([k, v]) => `${k}=${v}`)
        .join(" ")}${text}`
const ofTag = (t: HeadTag) => line(t.tag, "attrs" in t ? t.attrs : {}, "text" in t ? t.text : "")
/** The lines of the document's head: its title, meta, links and structured data. */
const headLines = () =>
  [...document.head.querySelectorAll("title, meta, link, script[type='application/ld+json']")].map((el) =>
    line(
      el.localName,
      Object.fromEntries([...el.attributes].filter((a) => a.name !== "id").map((a) => [a.name, a.value])),
      el.localName === "meta" || el.localName === "link" ? "" : (el.textContent ?? ""),
    ),
  )
const sorted = (lines: string[]) => [...lines].sort()

const DOCS: SitePage = "docs"
const DOCS_CARD = ROUTE_CARDS.findIndex((r) => r.id === "docs")

afterEach(() => {
  cleanup()
  document.head.querySelectorAll("title, meta, link, script").forEach((el) => el.remove())
})

describe("the docs' head table", () => {
  it("carries the docs' title three times: the title, og and X", () => {
    const tags = pageTags(DOCS).map(ofTag)
    const title = ROUTE_TITLES.docs
    expect(tags).toContain(`title ${title}`)
    expect(tags).toContain(`meta content=${title} property=og:title`)
    expect(tags).toContain(`meta content=${title} name=twitter:title`)
  })

  it("points the docs' previews at their own share card", () => {
    const tags = pageTags(DOCS).map(ofTag)
    for (const t of shareTags(shareCards()[DOCS_CARD])) expect(tags).toContain(ofTag(t))
    expect(tags).toContain(`link href=${ROUTE_CARDS[DOCS_CARD].url} rel=canonical`)
  })

  it("gives a docs section the head the section manifest writes, indexed, its breadcrumb by id", () => {
    const records = JSON.parse(sectionsManifest()) as { id: string; head: string }[]
    for (const id of [SECTIONS[0].id, "avatar", SECTIONS[SECTIONS.length - 1].id]) {
      const tags = pageTags(DOCS, id)
      const own = tags.filter((t) => !("attrs" in t) || !["author", "robots"].includes(t.attrs.name))
      expect(own.map(ofTag)).toEqual(sectionTags(id).map(ofTag))
      expect(records.find((r) => r.id === id)!.head).toBe(sectionTags(id).map(tagHtml).join("\n    "))
      expect(tags.map(ofTag)).toContain("meta content=index, follow name=robots")
      const crumb = tags.find((t) => t.tag === "script")!
      expect(crumb).toMatchObject({ attrs: { id: BREADCRUMB_ID }, text: docsBreadcrumb(id) })
      expect(tags.map(ofTag)).toContain(`meta content=${SITE_URL}/og/${id}.png property=og:image`)
      expect(tags.map(ofTag)).toContain(`link href=${docsMeta(id).url} rel=canonical`)
    }
    // an id no section has: the docs' own head
    expect(pageTags(DOCS, "nope")).toEqual(pageTags(DOCS))
  })
})

describe("the docs' head, rendered", () => {
  it("puts every tag of the docs in the document, once", () => {
    render(PageHead, { props: { page: DOCS } })
    expect(sorted(headLines())).toEqual(sorted(pageTags(DOCS).map(ofTag)))
    expect(document.title).toBe(ROUTE_TITLES.docs)
  })

  it("follows the docs from section to section, leaving nothing of the last behind", async () => {
    const view = render(PageHead, { props: { page: DOCS, section: "avatar" } })
    expect(sorted(headLines())).toEqual(sorted(pageTags(DOCS, "avatar").map(ofTag)))
    expect(document.getElementById(BREADCRUMB_ID)?.textContent).toBe(docsBreadcrumb("avatar"))
    await view.rerender({ page: DOCS, section: "bar" })
    expect(sorted(headLines())).toEqual(sorted(pageTags(DOCS, "bar").map(ofTag)))
    await view.rerender({ page: DOCS, section: "" })
    expect(sorted(headLines())).toEqual(sorted(pageTags(DOCS).map(ofTag)))
    expect(document.getElementById(BREADCRUMB_ID)).toBeNull()
  })
})
