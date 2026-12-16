// The docs' page: the shell around the sections (the rail, the sheet,
// "On this page", Share), one section per page by its route, each page
// holding only its section's pack, the page's head, and the routes'
// wiring. That every pack renders its sections with their nav items' ids
// and headings, through `DocSection`, is `docs-snippets.spec.ts`'s.
import { readdirSync, readFileSync, statSync } from "node:fs"
import { join } from "node:path"
import { cleanup, fireEvent, render } from "@testing-library/svelte"
import { flushSync } from "svelte"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { world } from "@dither-ui/kit/testing/world.ts"
import { STYLING_LABELS } from "@dither-ui/restyle"
import { GROUPS } from "@/pages/docs/groups"
import { pageTags } from "@/pages/docs/heads"
import { DOCS_GROUND, docsUrl, NAV_LINK, type PagePart, SHEET_ID } from "@/pages/docs/nav"
import { loadPack } from "@/pages/docs/pack-loaders"
import { PACK_NAMES, PACKS } from "@/pages/docs/packs"
import { SECTION_IDS } from "@/pages/docs/pages"
import { docsBreadcrumb, docsMeta } from "@/pages/docs/seo"
import { bandFill, SHEET_WIPE } from "@/widgets/site-header"
import ChartDocs from "@/pages/docs/components/ChartDocs.svelte"
import DocsNav from "@/pages/docs/DocsNav.svelte"
import DocsSheet from "@/pages/docs/DocsSheet.svelte"
import OnThisPage from "@/pages/docs/OnThisPage.svelte"
import QuickStart from "@/pages/docs/overview/QuickStart.svelte"
import SectionShare from "@/pages/docs/SectionShare.svelte"
import TextDocs from "@/pages/docs/text/TextDocs.svelte"
import * as frontRoute from "@/routes/docs/+page"
import FrontPage from "@/routes/docs/+page.svelte"
import * as sectionRoute from "@/routes/docs/[section]/+page"
import SectionPage from "@/routes/docs/[section]/+page.svelte"

const SITE = process.cwd()
const ids = GROUPS.flatMap((g) => g.items.map((i) => i.id))

let w: ReturnType<typeof world>
beforeEach(() => {
  w = world()
  vi.stubGlobal("scrollTo", vi.fn())
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: false,
    media: query,
    addEventListener() {},
    removeEventListener() {},
  }))
})
afterEach(() => {
  cleanup()
  w.restore()
  localStorage.clear()
  document.head.querySelectorAll("title, meta, link, script").forEach((el) => el.remove())
  delete document.documentElement.dataset.page
})

/** Lets Svelte run what a change queued: microtasks, timers, effects. */
const settle = async (turns = 6) => {
  for (let i = 0; i < turns; i++) {
    await Promise.resolve()
    await new Promise((r) => setTimeout(r, 0))
  }
  flushSync()
}

/** The docs' page as its routes mount it at an address: the route's `load`,
 * then its page with the data. */
async function openDocs(at: string) {
  const section = at.replace(/^\/docs\/?/, "")
  if (!section) return render(FrontPage, { props: { data: await frontRoute.load() } as never })
  return render(SectionPage, { props: { data: await sectionRoute.load({ params: { section } }) } as never })
}
/** The sections the flow shows: its rule holds the rest of the pack back
 * (`.docs-flow > section:not([id="<shown>"])`). */
const shownIds = () => {
  const rule = document.querySelector(".docs-flow > style")?.textContent ?? ""
  const held = rule.match(/^(.*) \{ display: none \}$/)?.[1]
  return [...document.querySelectorAll<HTMLElement>(".docs-flow > section")]
    .filter((s) => !held || !s.matches(held))
    .map((s) => s.id)
}
/** Wait for what a page mounts once it stands (a part read off its DOM). */
async function until(selector: string) {
  for (let i = 0; i < 400 && !document.querySelector(selector); i++) await new Promise((r) => setTimeout(r, 10))
  await settle()
}

describe("docs section packs", () => {
  it("names each family on its rail heading", () => {
    const { container } = render(DocsNav, { props: { activeId: "", variant: "rail" } })
    expect([...container.querySelectorAll("button[aria-expanded]")].map((b) => b.getAttribute("data-group"))).toEqual(
      GROUPS.map((g) => g.title),
    )
  })

  it("loads the pack of the section a page shows, a chunk for every pack", async () => {
    expect(await loadPack("shiny-text")).toBe(TextDocs)
    expect(await loadPack("area")).toBe(ChartDocs)
    // the front opens on the first section, so it loads that one's pack
    expect(await loadPack("")).toBe(QuickStart)
    // an id no section has loads nothing
    expect(await loadPack("no-such-section")).toBeUndefined()
    // every pack is a chunk of its own
    const packs = await Promise.all(PACK_NAMES.map((name) => loadPack(PACKS[name][0].id)))
    expect(packs.every(Boolean)).toBe(true)
    expect(new Set(packs).size).toBe(PACK_NAMES.length)
  })

  it("places the section's pack in the flow by the one table, none by name", () => {
    const page = readFileSync(join(SITE, "src/pages/docs/DocsPage.svelte"), "utf8")
    expect(page).toContain("<DocsPack {pack} {shown}")
    expect(page).not.toMatch(/import \w+ from "[^"]*\/\w+(Docs|Examples)\.svelte"/)
    expect(page).not.toMatch(/pack="/)
  })
})

describe("docs section list", () => {
  it("lists every section once, the one in view current, a tap naming it", () => {
    const go = vi.fn()
    const { container } = render(DocsNav, { props: { activeId: "slider", variant: "rail", onGo: go } })
    const links = [...container.querySelectorAll("a")]
    expect(links.map((a) => a.getAttribute("href")?.replace(/.*\/docs\//, ""))).toEqual(ids)
    expect([...container.querySelectorAll("[aria-current]")].map((a) => a.textContent?.trim())).toEqual(["Slider"])
    // the browser follows the link, each section a page of its own: nothing
    // under the page holds it back (the spec does, last, as jsdom goes nowhere)
    let followed: boolean | undefined
    document.addEventListener("click", (e) => ((followed = !e.defaultPrevented), e.preventDefault()), { once: true })
    links[3].dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }))
    expect(go.mock.calls).toEqual([[ids[3]]])
    expect(followed).toBe(true)
  })

  it("opens the group of the section in view, folds and unfolds the rest, and keeps every link in the page", async () => {
    const view = render(DocsNav, { props: { activeId: "slider", variant: "rail" } })
    const { container } = view
    const key = (title: string) => container.querySelector<HTMLButtonElement>(`button[data-group="${title}"]`)!
    const list = (title: string) => document.getElementById(key(title).getAttribute("aria-controls")!)!
    const open = () => GROUPS.filter((g) => key(g.title).getAttribute("aria-expanded") === "true").map((g) => g.title)
    expect(open()).toEqual(["Components"])
    expect(list("Components").style.display).toBe("")
    expect(list("Backgrounds").style.display).toBe("none")
    expect(list("Backgrounds").querySelectorAll("a").length).toBeGreaterThan(0)
    await fireEvent.click(key("Backgrounds"))
    expect(open()).toEqual(["Components", "Backgrounds"])
    await fireEvent.click(key("Components"))
    expect(open()).toEqual(["Backgrounds"])
    // moving to a section opens its group and leaves the reader's folds
    await view.rerender({ activeId: "shiny-text", variant: "rail" })
    await settle(1)
    expect(open()).toEqual(["Backgrounds", "Text"])
  })

  it("scrolls the rail, never the page, to put the current link in its middle", async () => {
    const rail = document.createElement("aside")
    rail.style.overflowY = "auto"
    document.body.append(rail)
    const view = render(DocsNav, { target: rail, props: { activeId: ids[0], variant: "rail" } })
    rail.getBoundingClientRect = () => ({ top: 0, bottom: 800, height: 800 }) as DOMRect
    const calls: ScrollToOptions[] = []
    rail.scrollTo = ((o: ScrollToOptions) => calls.push(o)) as typeof rail.scrollTo
    // The next section's link lies far below the rail's view.
    const far = ids[40]
    for (const a of rail.querySelectorAll("a"))
      a.getBoundingClientRect = () =>
        (a.getAttribute("href")?.endsWith(`/${far}`) ? { top: 3000, bottom: 3025 } : { top: 0, bottom: 25 }) as DOMRect
    await view.rerender({ activeId: far, variant: "rail" })
    await settle(1)
    expect(calls.at(-1)?.top).toBe(3000 - 400)
    expect(window.scrollTo).not.toHaveBeenCalled()
    view.unmount()
    rail.remove()
  })

  it("keeps its links 24px targets (WCAG 2.5.8): rail for a pointer, sheet for a finger", () => {
    // Each link is its text's line (1.5) plus its padding, 4px a unit.
    for (const cls of Object.values(NAV_LINK)) {
      const pad = Number(/py-([\d.]+)/.exec(cls)![1]) * 4
      const size = Number(/text-\[(\d+)px\]/.exec(cls)![1])
      expect(size * 1.5 + pad * 2).toBeGreaterThanOrEqual(24)
    }
    const sheet = (s: string) => Number(/py-([\d.]+)/.exec(s)![1])
    expect(sheet(NAV_LINK.sheet)).toBeGreaterThan(sheet(NAV_LINK.rail))
  })
})

describe("docs sections sheet", () => {
  const parts = (): PagePart[] => [
    { label: "Slider", el: document.createElement("h2") },
    { label: "API", el: document.createElement("table") },
  ]

  it("opens as a modal with focus inside, holds the page and closes every way", async () => {
    const key = document.createElement("button")
    document.body.append(key)
    key.focus()
    const shown = parts()
    const close = vi.fn()
    const go = vi.fn()
    const part = vi.fn()
    const props = { activeId: "slider", parts: shown, onClose: close, onGo: go, onPart: part }
    const view = render(DocsSheet, { props: { open: false, ...props } })
    expect(document.getElementById(SHEET_ID)).toBeNull()
    await view.rerender({ open: true, ...props })
    await settle(2)
    const dialog = document.getElementById(SHEET_ID)!
    expect(dialog.getAttribute("role")).toBe("dialog")
    expect(dialog.getAttribute("aria-modal")).toBe("true")
    expect(dialog.getAttribute("aria-label")).toBe("Docs sections")
    expect(dialog.contains(document.activeElement)).toBe(true)
    expect(document.activeElement?.getAttribute("aria-label")).toBe("Close sections")
    expect(document.documentElement.style.overflow).toBe("hidden")
    // The section in view and the parts of it, a tap on each naming it.
    expect(dialog.querySelector("[aria-current]")?.textContent?.trim()).toBe("Slider")
    const api = [
      ...dialog.querySelectorAll<HTMLButtonElement>('[aria-current] + ul[aria-label="On this page"] button'),
    ].find((b) => b.textContent?.trim() === "API")!
    api.click()
    expect(part.mock.calls[0]?.[0]).toBe(shown[1].el)
    const aurora = dialog.querySelector<HTMLAnchorElement>('a[href$="/docs/aurora"]')!
    aurora.addEventListener("click", (e) => e.preventDefault(), { once: true })
    aurora.click()
    expect(go.mock.calls[0]).toEqual(["aurora"])
    // The header stands at its head, "Close" where the sections key was, and
    // each family is a band of the menu's, one step of the ink per family.
    expect(dialog.querySelector(".sheet-head .site-capsule")).not.toBeNull()
    expect(dialog.querySelector(".sheet-title")?.textContent).toBe(`Sections ${ids.length}`)
    const bands = [...dialog.querySelectorAll<HTMLElement>(".nav-grp")]
    expect(bands).toHaveLength(GROUPS.length)
    const fill = (css: string) => Object.assign(document.createElement("i").style, { background: css }).background
    expect(bands.map((b) => b.style.background)).toEqual(GROUPS.map((_, i) => fill(bandFill(i, GROUPS.length))))
    expect(new Set(bands.map((b) => b.style.background)).size).toBe(GROUPS.length)
    expect(dialog.querySelectorAll(".menu-seam")).toHaveLength(GROUPS.length)
    // Escape and the close key each ask to close.
    dialog.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }))
    dialog.querySelector<HTMLButtonElement>('[aria-label="Close sections"]')!.click()
    expect(close).toHaveBeenCalledTimes(2)
    // Closed: the page scrolls again and focus goes back to the key.
    await view.rerender({ open: false, ...props })
    await settle(1)
    // It rolls back up over the wipe's length, then goes.
    expect(document.getElementById(SHEET_ID)).not.toBeNull()
    await new Promise((r) => setTimeout(r, SHEET_WIPE.duration * 1000 + 50))
    flushSync()
    expect(document.getElementById(SHEET_ID)).toBeNull()
    expect(document.documentElement.style.overflow).toBe("")
    expect(document.activeElement).toBe(key)
    key.remove()
  })

  it("leaves the parts out when the section in view has only its heading", async () => {
    const { unmount } = render(DocsSheet, { props: { open: true, activeId: "slider", parts: parts().slice(0, 1) } })
    await settle(1)
    expect(document.getElementById(SHEET_ID)).not.toBeNull()
    expect(document.querySelector('[aria-label="On this page"]')).toBeNull()
    unmount()
    expect(document.documentElement.style.overflow).toBe("")
  })
})

describe("the rail right of the content", () => {
  it("lists the parts as keys that name their element, the first marked", () => {
    const shown: PagePart[] = [
      { label: "Avatar", el: document.createElement("h2") },
      { label: "Names", el: document.createElement("h3") },
    ]
    const go = vi.fn()
    const { container } = render(OnThisPage, { props: { parts: shown, onGo: go } })
    const keys = [...container.querySelectorAll("button")]
    expect(container.querySelector("nav")?.getAttribute("aria-label")).toBe("On this page")
    expect(keys.map((b) => b.textContent)).toEqual(["Avatar", "Names"])
    expect(keys.map((b) => b.classList.contains("border-foreground"))).toEqual([true, false])
    keys[1].click()
    expect(go.mock.calls[0]?.[0]).toBe(shown[1].el)
  })

  it("shares the section: a disclosure with its card and three copies, each announced", async () => {
    const writeText = vi.fn(async () => {})
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true })
    const view = render(SectionShare, { props: { id: "avatar" } })
    const { container } = view
    const key = container.querySelector<HTMLButtonElement>("button[aria-controls='section-share']")!
    expect(key.textContent).toBe("Share this section")
    expect(key.getAttribute("aria-expanded")).toBe("false")
    // the card loads only once the disclosure is open
    expect(container.querySelector("img")).toBeNull()
    await fireEvent.click(key)
    expect(key.getAttribute("aria-expanded")).toBe("true")
    const img = container.querySelector("img")!
    expect(img.getAttribute("src")).toMatch(/\/og\/avatar\.gif$/)
    expect(img.alt).toBe("The Avatar card, playing")
    const copies = () => [...container.querySelectorAll<HTMLButtonElement>("#section-share button")]
    expect(copies().map((b) => b.textContent)).toEqual(["Copy link", "Copy Markdown", "Copy HTML"])
    const url = docsMeta("avatar").url
    copies()[0].click()
    await settle(2)
    expect(writeText.mock.calls[0]).toEqual([url])
    expect(copies()[0].textContent).toBe("Copied")
    expect(container.querySelector("[aria-live='polite']")?.textContent).toBe("link copied")
    copies()[1].click()
    copies()[2].click()
    await settle(2)
    const card = "https://dither-ui.com/og/avatar.gif"
    expect(writeText.mock.calls.slice(1)).toEqual([
      [`[![Avatar in the dither-ui docs](${card})](${url})`],
      [`<a href="${url}"><img src="${card}" alt="Avatar in the dither-ui docs" width="600" height="315"></a>`],
    ])
    // where no build drew the card, the image hides itself; a new section tries again
    await fireEvent.error(img)
    expect(container.querySelector("img")).toBeNull()
    await view.rerender({ id: "button" })
    await settle(1)
    expect(container.querySelector("img")?.getAttribute("src")).toMatch(/\/og\/button\.gif$/)
    expect(copies().map((b) => b.textContent)).toEqual(["Copy link", "Copy Markdown", "Copy HTML"])
  })
})

describe("the docs' page", () => {
  it("lists the parts of a section opened straight from its address", async () => {
    await openDocs("/docs/avatar")
    await until('nav[aria-label="On this page"]')
    const rail = document.querySelector('nav[aria-label="On this page"]')!
    expect([...rail.querySelectorAll("button")].map((b) => b.textContent)).toEqual(["Avatar", "Names", "API"])
    expect(shownIds()).toEqual(["avatar"])
    // the front stays as the screen readers' h1 only
    const front = [...document.querySelectorAll<HTMLElement>("[data-docs-front]")]
    expect(front).toHaveLength(1)
    expect(front[0].classList.contains("sr-only")).toBe(true)
    expect(front[0].querySelector("h1")?.textContent).toBe("Documentation")
  })

  it("opens the docs' own address on the first section, under the front", async () => {
    await openDocs("/docs")
    await settle()
    expect(shownIds()).toEqual([SECTION_IDS[0]])
    const front = [...document.querySelectorAll<HTMLElement>("[data-docs-front]")]
    expect(front).toHaveLength(2)
    expect(front[0].classList.contains("sr-only")).toBe(false)
    expect([...front[0].querySelectorAll(".speed-tag")].map((t) => t.textContent)).toEqual([
      `${ids.length} sections`,
      "Svelte",
      "Tailwind or CSS",
    ])
    // no Share for the front: it is no section's page
    expect(document.querySelector("button[aria-controls='section-share']")).toBeNull()
  })

  it("holds only its section's pack, never another's", async () => {
    // every pack rendered hidden once held most of a section page's nodes
    // and every one of its canvases
    await openDocs("/docs/area")
    await settle()
    expect(["area", "button", "palette"].map((id) => !!document.getElementById(id))).toEqual([true, false, false])
  }, 30_000)

  it("holds a deferred section's demos back: only its own section's show", async () => {
    // the chart pack's other sections, rendered hidden, nearly doubled a chart's page
    await openDocs("/docs/area")
    await settle()
    const cards = (id: string) => document.querySelectorAll(`#${id} [data-demo-card]`).length
    expect([cards("area"), cards("bar")]).toEqual([1, 0])
    expect(document.querySelector("#bar h2")?.textContent).toBe("Bar chart")
  }, 30_000)

  it("renders a section that loads heavy code only on its own page", async () => {
    // the Engine reads the model parsers and the world engine
    const styling = await openDocs("/docs/styling")
    await settle()
    expect(document.querySelector("#engine dl")).toBeNull()
    styling.unmount()
    await openDocs("/docs/engine")
    await until("#engine dl")
    expect(shownIds()).toEqual(["engine"])
    expect(document.querySelector("#engine h2")?.textContent).toBe("Engine")
  }, 30_000)

  it("shows one section of its pack, and lists its parts", async () => {
    // a family's every section once showed at once
    await openDocs("/docs/shiny-text")
    await until('nav[aria-label="On this page"] button')
    expect(shownIds()).toEqual(["shiny-text"])
    expect(document.querySelectorAll('nav[aria-label="On this page"] button').length).toBeGreaterThan(0)
    // only the rule that holds the rest back in the server's bytes names it
    expect(document.querySelector(".docs-flow > style")?.textContent).toBe(
      '.docs-flow > section:not([id="shiny-text"]) { display: none }',
    )
  }, 30_000)

  it("leads to every section's own page: the rail, the pager, the breadcrumb and the search", async () => {
    await openDocs("/docs/bar")
    await settle()
    // the rail: a link the browser follows, the section in view current
    const link = document.querySelector<HTMLAnchorElement>('nav[aria-label="Docs sections"] a[href$="/docs/pie"]')!
    expect(link.getAttribute("href")).toBe(docsUrl("pie"))
    expect(
      [...document.querySelectorAll('nav[aria-label="Docs sections"] [aria-current]')].map((a) => a.textContent),
    ).toEqual(["Bar chart"])
    // the pager: the sections either side, in the sidebar's order, each with its group
    const pager = [...document.querySelectorAll<HTMLAnchorElement>('nav[aria-label="Previous and next sections"] a')]
    expect(pager.map((a) => a.textContent)).toEqual(["Previous, ComponentsLine chart", "Next, ComponentsPie chart"])
    expect(pager.map((a) => a.getAttribute("href"))).toEqual([docsUrl("line"), docsUrl("pie")])
    // the breadcrumb: the docs, then the section's group by its first section
    const crumbs = [...document.querySelectorAll<HTMLAnchorElement>('nav[aria-label="Breadcrumb"] a')]
    expect(crumbs.map((a) => [a.textContent, a.getAttribute("href")])).toEqual([
      ["Docs", docsUrl(SECTION_IDS[0])],
      ["Components", docsUrl("area")],
    ])
    // two links a slash apart: each a 24px target (WCAG 2.5.8), which a phone's walk measured at 22px as inline text
    for (const a of crumbs) expect([...a.classList]).toEqual(expect.arrayContaining(["inline-flex", "min-h-6"]))
    // the search: Ctrl K opens the palette over the whole IA; nothing by
    // that name, the page says so in its own words
    await fireEvent.keyDown(window, { key: "k", ctrlKey: true })
    await settle(1)
    await fireEvent.input(document.querySelector<HTMLInputElement>('input[placeholder="Search docs…"]')!, {
      target: { value: "zzzz" },
    })
    expect(document.body.textContent).toContain("Nothing in the docs is called “zzzz”.")
  })

  it("sets its head from the section: title, description, canonical, og, X and the breadcrumb", async () => {
    const head = () => ({
      title: document.title,
      description: document.querySelector<HTMLMetaElement>('meta[name="description"]')?.content,
      canonical: document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.getAttribute("href"),
      og: ["og:type", "og:title", "og:description", "og:url"].map(
        (p) => document.querySelector<HTMLMetaElement>(`meta[property="${p}"]`)?.content,
      ),
      x: ["twitter:card", "twitter:title", "twitter:description"].map(
        (n) => document.querySelector<HTMLMetaElement>(`meta[name="${n}"]`)?.content,
      ),
      breadcrumb: document.getElementById("docs-breadcrumb")?.textContent,
      crumbType: document.getElementById("docs-breadcrumb")?.getAttribute("type"),
    })
    // The docs' own address says in a preview what the head table says of
    // it; a section, its meta.
    const front = (key: string) =>
      pageTags("docs").flatMap((t) =>
        t.tag === "meta" && (t.attrs.property ?? t.attrs.name) === key ? [t.attrs.content] : [],
      )[0]
    const of = (id: string) => {
      const m = docsMeta(id)
      return {
        title: m.title,
        description: m.description,
        canonical: m.url,
        og: [id ? "article" : "website", m.title, id ? m.description : front("og:description"), m.url],
        x: ["summary_large_image", m.title, id ? m.description : front("twitter:description")],
        breadcrumb: id ? docsBreadcrumb(id) : undefined,
        crumbType: id ? "application/ld+json" : undefined,
      }
    }
    for (const [at, id] of [
      ["/docs/avatar", "avatar"],
      ["/docs/bar", "bar"],
      ["/docs", ""],
    ]) {
      const view = await openDocs(at)
      await settle()
      expect(head()).toEqual(of(id))
      expect(document.querySelectorAll('link[rel="canonical"]')).toHaveLength(1)
      view.unmount()
    }
  })

  it("names the browser chrome's colour as the docs' dark ground until the page has painted", async () => {
    await openDocs("/docs/avatar")
    expect(document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')?.content).toBe(DOCS_GROUND)
    const css = readFileSync(join(SITE, "src/app/styles.css"), "utf8")
    const rule = /:root\.dark\[data-page="docs"\]\s*\{[^}]*--background:\s*(#[0-9a-f]{6})/i.exec(css)
    expect(rule?.[1].toLowerCase()).toBe(DOCS_GROUND)
  })

  it("switches what the page's code is written in, its sounds and its theme from the page's row", async () => {
    await openDocs("/docs/styling")
    await until('main [role="group"][aria-label="Styling"]')
    const group = (name: string) => document.querySelector(`main [role="group"][aria-label="${name}"]`)!
    const pressed = (name: string) =>
      [...group(name).querySelectorAll("button[aria-pressed='true']")].map((b) => b.textContent?.trim())
    // the code is Svelte: there is no framework to switch
    expect(document.querySelector('main [role="group"][aria-label="Framework"]')).toBeNull()
    expect(pressed("Styling")).toEqual(["Tailwind"])
    expect([...group("Styling").querySelectorAll("button")].map((b) => b.textContent?.trim())).toEqual(
      Object.values(STYLING_LABELS),
    )
    const code = () => document.querySelector("#styling pre")?.textContent ?? ""
    const tailwind = code()
    expect(tailwind).toContain("<AreaChart")
    await fireEvent.click([...group("Styling").querySelectorAll("button")][1])
    expect(pressed("Styling")).toEqual([STYLING_LABELS.css])
    expect(code()).not.toBe(tailwind)
    await fireEvent.click([...group("Styling").querySelectorAll("button")][0])
    expect(code()).toBe(tailwind)
    const sound = document.querySelector<HTMLButtonElement>('button[aria-label="Interface sounds"]')!
    expect(sound.getAttribute("aria-pressed")).toBe("true")
    await fireEvent.click(sound)
    expect(sound.getAttribute("aria-pressed")).toBe("false")
    expect(sound.title).toBe("Interface sounds: off")
    await fireEvent.click(sound)
    const theme = document.querySelector<HTMLButtonElement>('button[aria-label="Use light theme"]')!
    await fireEvent.click(theme)
    await settle(2)
    expect(theme.getAttribute("aria-label")).toBe("Use dark theme")
    expect(document.documentElement.classList.contains("dark")).toBe(false)
    await fireEvent.click(theme)
    await settle(2)
  })

  it("opens the sections sheet from the header's key and closes it on a pick", async () => {
    await openDocs("/docs/avatar")
    await settle()
    const key = document.querySelector<HTMLButtonElement>('button[aria-label="Browse sections"]')!
    expect(key.getAttribute("aria-controls")).toBe(SHEET_ID)
    expect(key.getAttribute("aria-expanded")).toBe("false")
    await fireEvent.click(key)
    await settle(2)
    expect(key.getAttribute("aria-expanded")).toBe("true")
    const sheet = document.getElementById(SHEET_ID)!
    // the parts of the section in view under its link
    expect(
      [...sheet.querySelectorAll('[aria-current] + ul[aria-label="On this page"] button')].map((b) => b.textContent),
    ).toEqual(["Names", "API"])
    // a pick is a link the browser follows: the sheet shuts as it goes
    const pick = sheet.querySelector<HTMLAnchorElement>('a[href$="/docs/bar"]')!
    pick.addEventListener("click", (e) => e.preventDefault(), { once: true })
    await fireEvent.click(pick)
    await settle()
    expect(key.getAttribute("aria-expanded")).toBe("false")
  })

  it("picks a variant from a gallery: the tile pressed, the code what the preview shows", async () => {
    await openDocs("/docs/button")
    await settle()
    w.show()
    await settle(2)
    const chip = (text: string) =>
      [...document.querySelectorAll<HTMLButtonElement>("#button [data-demo-card] button[aria-pressed]")].find(
        (b) => b.textContent?.trim() === text,
      )!
    expect(chip("gradient").getAttribute("aria-pressed")).toBe("true")
    await fireEvent.click(chip("hatched"))
    await fireEvent.click(chip("bloom low"))
    expect(chip("gradient").getAttribute("aria-pressed")).toBe("false")
    expect(chip("hatched").getAttribute("aria-pressed")).toBe("true")
    expect(chip("hatched").classList.contains("ring-on")).toBe(true)
    expect(chip("bloom low").getAttribute("aria-pressed")).toBe("true")
  })

  it("writes no screen reader's word against the one before it: a leading space is a held string", () => {
    // Svelte drops the space a tag's text starts with, so "GitHub repo (opens
    // in a new tab)" read as "GitHub repo(opens in a new tab)"
    const files = (dir: string): string[] =>
      readdirSync(dir).flatMap((n) => {
        const p = join(dir, n)
        return statSync(p).isDirectory() ? files(p) : n.endsWith(".svelte") ? [p] : []
      })
    const lost = files(join(SITE, "src")).flatMap((file) =>
      [...readFileSync(file, "utf8").matchAll(/class="sr-only"> [^<{]/g)].map(() => file.slice(SITE.length + 1)),
    )
    expect(lost).toEqual([])
  })
})

describe("the docs' routes", () => {
  it("are files: the docs' opening page over the first section, and one page a section", async () => {
    expect(await frontRoute.load()).toEqual({ section: "", pack: QuickStart })
    expect(await sectionRoute.load({ params: { section: "area" } })).toEqual({ section: "area", pack: ChartDocs })
    // an id no section has is an address nothing lives at: the missing page, with its 404
    await expect(sectionRoute.load({ params: { section: "no-such-section" } })).rejects.toMatchObject({ status: 404 })
  })

  it("prerender every section from the docs' own table, never a kept list", () => {
    expect(sectionRoute.entries()).toEqual(ids.map((section) => ({ section })))
    for (const id of ids) expect(id).toMatch(/^[\w-]+$/)
  })
})
