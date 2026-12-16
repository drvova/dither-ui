// What the build writes beside the pages and what each page's head says:
// the crawler files, the share cards' embeds and the install surface the
// `siteFiles` plugin emits, the one head table, the shell every page is
// rendered into, the root's `data-page` marker and the old hash links. The
// builders' own rules are pinned by the framework-free specs beside this
// folder (`crawler-files`, `install`, `titles`, `first-paint`). The pages
// here are the ones the SvelteKit site builds today, the landing and the
// missing page; the docs' and the Studio's come back with those pages.
import { existsSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { cleanup, render } from "@testing-library/svelte"
import { afterEach, describe, expect, it } from "vitest"
import { APP_HEAD, ICON_HEAD, ICONS, MANIFEST, installFiles, webManifest } from "@/app/install-files"
import { PAGE_END_ID, PAGE_EXPECT, speculationRules } from "@/app/page-reveal"
import { shell } from "@/app/shell"
import { BRIDGE_FILE } from "@/features/agent/bridge-file"
import { componentEmbed, llmsTxt, oembed, robotsTxt, sectionsManifest, sitemapXml } from "@/pages/docs/crawler-files"
import { SECTIONS } from "@/pages/docs/groups"
import { DISPLAY_FACE, pageOf, pageTags, TURNS_WITH_THEME } from "@/pages/docs/heads"
import PageHead from "@/pages/docs/PageHead.svelte"
import { SITE_URL } from "@/pages/docs/seo"
import { type HeadTag, ROUTE_CARDS, shareCards, shareTags } from "@/pages/docs/share-cards"
import { ROUTE_TITLES } from "@/shared/config/titles"
import { legacyAddress, legacyAt } from "@/shared/lib/legacy"
import { THEME_HEAD_SCRIPT } from "@/shared/lib/theme"
import { CAPTURE_PATH } from "@/shared/ui/mascot-capture"
import { siteFileList, siteFiles } from "../../build/site-files"

const SITE = join(__dirname, "../..")
const read = (root: string, file: string) => readFileSync(join(root, file), "utf8")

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
/** The lines of a document's head: its title, meta, links and structured
 * data, less what `skip` matches. */
function headLines(doc: Document, skip: string): string[] {
  return [...doc.head.querySelectorAll("title, meta, link, script[type='application/ld+json']")]
    .filter((el) => !el.matches(skip))
    .map((el) =>
      line(
        el.localName,
        Object.fromEntries([...el.attributes].filter((a) => a.name !== "id").map((a) => [a.name, a.value])),
        el.localName === "meta" || el.localName === "link" ? "" : (el.textContent ?? ""),
      ),
    )
}
const parse = (html: string) => new DOMParser().parseFromString(html, "text/html")
const sorted = (lines: string[]) => [...lines].sort()

/** The pages the site builds today, each with the route that renders it. */
const BUILT = ["landing", "missing"] as const
/** The cards in the routes' order: the landing's is the first. */
const LANDING_CARD = ROUTE_CARDS.findIndex((r) => r.id === "home")

afterEach(() => {
  cleanup()
  document.head.querySelectorAll("title, meta, link, script").forEach((el) => el.remove())
})

describe("the head table", () => {
  it("carries the landing's title three times: the title, og and X", () => {
    const tags = pageTags("landing").map(ofTag)
    const title = ROUTE_TITLES.landing
    expect(tags).toContain(`title ${title}`)
    expect(tags).toContain(`meta content=${title} property=og:title`)
    expect(tags).toContain(`meta content=${title} name=twitter:title`)
  })

  it("keeps the copy bans in every title", () => {
    for (const title of Object.values(ROUTE_TITLES)) expect(title).not.toMatch(/[—·]/)
  })

  it("points the landing's previews at its own share card", () => {
    const tags = pageTags("landing").map(ofTag)
    for (const t of shareTags(shareCards()[LANDING_CARD])) expect(tags).toContain(ofTag(t))
    expect(tags).toContain(`link href=${ROUTE_CARDS[LANDING_CARD].url} rel=canonical`)
  })

  it("gives the missing page its title and nothing a crawler could index it by", () => {
    expect(pageTags("missing")).toEqual([{ tag: "title", text: ROUTE_TITLES.missing }])
  })
})

describe("a page's head, rendered", () => {
  for (const page of BUILT)
    it(`puts every tag of the ${page} in the document, once`, () => {
      render(PageHead, { props: { page } })
      expect(sorted(headLines(document, "none"))).toEqual(sorted(pageTags(page).map(ofTag)))
      expect(document.title).toBe(ROUTE_TITLES[page])
    })

  it("keeps a `<` from opening a tag inside structured data", () => {
    render(PageHead, { props: { page: "landing" } })
    expect(document.head.querySelector("script[type='application/ld+json']")!.innerHTML).not.toContain("<")
  })
})

describe("the page an address opens on", () => {
  it("is the route the address names, a docs section only when it exists", () => {
    for (const [path, page] of [
      ["/", "landing"],
      ["/index.html", "landing"],
      ["/docs", "docs"],
      ["/docs/", "docs"],
      ["/docs/button", "docs"],
      ["/docs/button/", "docs"],
      ["/docs/button/index.html", "docs"],
      ["/studio", "studio"],
      ["/studio/", "studio"],
      ["/nowhere", "missing"],
      ["/404.html", "missing"],
      ["/docs/no-such-section", "missing"],
      ["/docs/button/more", "missing"],
      ["/studios", "missing"],
      // no page of the site: the player and the cards' renderer
      ["/play", null],
      ["/play/", null],
      ["/og/index.html", null],
    ] as const)
      expect(pageOf(path), path).toBe(page)
  })

  it("moves an old hash link on the landing's address to the page it names", () => {
    expect(legacyAddress("#/docs/avatar")).toBe("/docs/avatar")
    expect(legacyAddress("#/docs")).toBe("/docs")
    expect(legacyAddress("#/studio")).toBe("/studio")
    expect(legacyAddress("#/studio/")).toBe("/studio")
    expect(legacyAddress("#/studio/new/film")).toBe("/studio#new/film")
    for (const hash of ["", "#", "#build", "#docs", "#/play"]) expect(legacyAddress(hash), hash).toBeNull()
    // on the landing, and on the docs' front for a section it named; the
    // docs' front with no section, and any other page, stay where they are
    expect(legacyAt("/", "#/docs/avatar")).toBe("/docs/avatar")
    expect(legacyAt("/docs", "#/docs/avatar")).toBe("/docs/avatar")
    expect(legacyAt("/docs/", "#/docs/avatar")).toBe("/docs/avatar")
    for (const [path, hash] of [
      ["/docs", "#/docs"],
      ["/docs/", "#/docs/"],
      ["/docs/area", "#/docs/avatar"],
      ["/studio", "#/docs/avatar"],
    ])
      expect(legacyAt(path, hash), path + hash).toBeNull()
    // the client's init applies it before the page hydrates; the page
    // hydrates once its stylesheets stand
    const init = read(SITE, "src/hooks.client.ts")
    expect(init).toMatch(/const legacy = legacyAt\(appPathname\(\), location\.hash\)/)
    expect(init).toMatch(/if \(legacy\) location\.replace\(routePath\(legacy\)\)\s+else await sheetsReady\(\)/)
  })
})

describe("the files the build writes beside the pages", async () => {
  const emitted: Record<string, string | Uint8Array> = {}
  const run = (environment: string, into: Record<string, string | Uint8Array>) =>
    (siteFiles().generateBundle as unknown as (this: unknown) => Promise<void>).call({
      environment: { name: environment },
      emitFile: (f: { fileName: string; source: string | Uint8Array }) => void (into[f.fileName] = f.source),
    })
  await run("client", emitted)
  const cards = shareCards()

  it("are emitted once, with the browser's assets, and are a plugin of the build", async () => {
    const server: Record<string, string | Uint8Array> = {}
    await run("ssr", server)
    expect(Object.keys(server)).toEqual([])
    expect(Object.keys(emitted).sort()).toEqual(Object.keys(await siteFileList()).sort())
    expect(read(SITE, "vite.config.ts")).toMatch(/plugins: \[[^\]]*siteFiles\(\)/)
  })

  it("are the crawler files, written by their builders", () => {
    expect(emitted["sitemap.xml"]).toBe(sitemapXml())
    expect(emitted["robots.txt"]).toBe(robotsTxt())
    expect(emitted["llms.txt"]).toBe(llmsTxt())
    expect(emitted["og/sections.json"]).toBe(sectionsManifest())
  })

  it("list the three routes and every docs section once in the sitemap, each a page of the routes", () => {
    const locs = [...(emitted["sitemap.xml"] as string).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
    expect(locs).toEqual([
      `${SITE_URL}/`,
      `${SITE_URL}/docs`,
      `${SITE_URL}/studio`,
      ...SECTIONS.map((s) => `${SITE_URL}/docs/${s.id}`),
    ])
    expect(new Set(locs).size).toBe(locs.length)
    // every address is one the routes answer with a page, never the missing one
    for (const loc of locs) expect(pageOf(new URL(loc).pathname), loc).not.toBe("missing")
  })

  it("allow every crawler, keep only the cards' renderer from them and name the sitemap", () => {
    const robots = emitted["robots.txt"] as string
    expect(robots).toContain("User-agent: *\nAllow: /")
    expect(robots).toContain(`Sitemap: ${SITE_URL}/sitemap.xml`)
    expect(robots.match(/^Disallow: .+$/gm)).toEqual([
      "Disallow: /og/$",
      "Disallow: /og/index.html",
      "Disallow: /og/sections.json",
    ])
    expect((emitted["llms.txt"] as string).split("\n").slice(0, 3)).toEqual([
      "# dither-ui",
      "",
      expect.stringMatching(/^> /),
    ])
  })

  it("give every share card its Discord component embed and its oEmbed photo", () => {
    expect(cards.map((c) => c.id)).toEqual([...ROUTE_CARDS.map((r) => r.id), ...SECTIONS.map((s) => s.id)])
    for (const card of cards) {
      expect(emitted[`embed/${card.id}.json`]).toBe(componentEmbed(card))
      expect(emitted[`oembed/${card.id}.json`]).toBe(oembed(card))
      expect(new TextEncoder().encode(emitted[`embed/${card.id}.json`] as string).length).toBeLessThan(3000)
    }
    expect(Object.keys(emitted).filter((f) => /^o?embed\//.test(f))).toHaveLength(cards.length * 2)
    // what a page's head points at is a file the build writes
    for (const page of BUILT)
      for (const t of pageTags(page))
        if (t.tag === "link" && /embed/.test(t.attrs.href))
          expect(emitted[t.attrs.href.slice(SITE_URL.length + 1)], t.attrs.href).toBeDefined()
  })

  it("are the install surface: the Studio's manifest and every icon, drawn at build", () => {
    for (const [name, body] of Object.entries(installFiles())) expect(emitted[name]).toEqual(body)
    expect(emitted[MANIFEST]).toBe(webManifest())
    for (const icon of ICONS) {
      const bytes = emitted[icon.path] as Uint8Array
      expect([...bytes.subarray(0, 8)]).toEqual([137, 80, 78, 71, 13, 10, 26, 10])
      const view = new DataView(bytes.buffer, bytes.byteOffset)
      expect([view.getUint32(16), view.getUint32(20)]).toEqual([icon.size, icon.size])
    }
    // each of the manifest's icons resolves from its folder to a file here
    for (const icon of JSON.parse(webManifest()).icons)
      expect(emitted[new URL(icon.src, `https://x/${MANIFEST}`).pathname.slice(1)]).toBeInstanceOf(Uint8Array)
    // and so does every file the heads link to
    for (const t of [...ICON_HEAD, ...APP_HEAD]) if (t.attrs.href) expect(emitted[t.attrs.href]).toBeDefined()
  })

  it("are the bridge as the repo holds it, and the mascot's capture", () => {
    expect(emitted[BRIDGE_FILE]).toBe(read(SITE, "../bridge/src/dither-bridge.mjs"))
    expect((emitted[CAPTURE_PATH] as Uint8Array).length % 32).toBe(0)
    expect((emitted[CAPTURE_PATH] as Uint8Array).length).toBeGreaterThan(0)
  })
})

describe("the shell and the routes", () => {
  const FACE = "/_app/immutable/assets/michroma-latin.woff2"
  const of = (path: string) => {
    const parts = shell(path, "/", FACE)
    return { ...parts, doc: parse(`<html ${parts.root}><head>${parts.head}</head><body>${parts.end}</body></html>`) }
  }

  it("carries its head scripts and markers on the site's pages only", () => {
    for (const [path, page] of [
      ["/", "landing"],
      ["/404.html", "missing"],
      ["/nowhere", "missing"],
    ] as const) {
      const { doc } = of(path)
      // the root names the page in the bytes, so the first frame is the page's own
      expect(doc.documentElement.dataset.page, path).toBe(page)
      expect(doc.head.querySelector(`link[rel="expect"][href="#${PAGE_END_ID}"]`)?.getAttribute("blocking")).toBe(
        "render",
      )
      const inline = [...doc.head.querySelectorAll("script:not([type])")].map((s) => s.textContent)
      expect(inline.includes(THEME_HEAD_SCRIPT), path).toBe(TURNS_WITH_THEME[page])
      expect(doc.head.querySelector("script[type=speculationrules]")!.textContent).toBe(speculationRules("/"))
      for (const t of ICON_HEAD)
        expect(
          doc.head.querySelector(`link[rel="${t.attrs.rel}"][href="/${t.attrs.href}"]`),
          t.attrs.href,
        ).not.toBeNull()
      const face = doc.head.querySelector('link[rel=preload][as=font][crossorigin=""]')
      expect(face?.getAttribute("href") ?? null, path).toBe(DISPLAY_FACE[page] ? FACE : null)
      // the marker the hand-off waits for closes the body
      expect(doc.body.lastElementChild?.id).toBe(PAGE_END_ID)
      expect(doc.getElementById(PAGE_END_ID)!.hidden).toBe(true)
    }
    expect(PAGE_EXPECT).toEqual({ rel: "expect", href: `#${PAGE_END_ID}`, blocking: "render" })
    // the player and the cards' renderer are no page of the site
    for (const path of ["/play/", "/og/index.html"])
      expect(shell(path, "/", FACE)).toEqual({ root: "", head: "", end: "" })
    // the face it fetches with the HTML is the display face's own file, and
    // the template sets the marker after the page's body
    expect(read(SITE, "src/hooks.server.ts")).toContain(
      'import michroma from "@/shared/fonts/michroma-latin.woff2?url"',
    )
    expect(existsSync(join(SITE, "src/shared/fonts/michroma-latin.woff2"))).toBe(true)
    const template = read(SITE, "src/app.html")
    expect(template.indexOf("%sveltekit.body%")).toBeLessThan(template.indexOf("%dither.end%"))
    // no script moves anything: the head carries none for the motion
    expect(read(SITE, "src/app/shell.ts")).not.toMatch(/PAGE_REVEAL|RISE_HEAD|installPress/)
  })

  it("sets the reader's stored theme before the first paint, as the app then keeps it", () => {
    const root = document.documentElement
    const run = (stored: string | null) => {
      root.classList.add("dark")
      if (stored === null) localStorage.removeItem("dither-theme")
      else localStorage.setItem("dither-theme", stored)
      new Function(THEME_HEAD_SCRIPT)()
      return root.classList.contains("dark")
    }
    expect(run("light")).toBe(false)
    expect(run("dark")).toBe(true)
    expect(run(null)).toBe(true)
    localStorage.removeItem("dither-theme")
    root.classList.remove("dark")
  })

  it("leaves the page transition to the stylesheet: the client takes none", () => {
    expect(read(SITE, "src/hooks.client.ts")).not.toMatch(/ViewTransition|pagereveal|installPress/)
  })

  it("sets every page's head from the one table", () => {
    /** The head tags a Svelte file writes itself, but the page's own theme colour. */
    const own = (source: string) =>
      [...source.matchAll(/<svelte:head>([\s\S]*?)<\/svelte:head>/g)]
        .flatMap((m) => m[1].match(/<(title|link|meta)\b[^>]*>/g) ?? [])
        .filter((t) => !/theme-color/.test(t))
    for (const [file, use, extra] of [
      ["src/routes/+page.svelte", '<PageHead page="landing" />', []],
      // never indexed while it stands: its one tag beyond the table's
      ["src/routes/404.html/+page.svelte", '<PageHead page="missing" />', ['<meta name="robots" content="noindex" />']],
    ] as const) {
      const source = read(SITE, file)
      expect(source, file).toContain(use)
      expect(own(source), file).toEqual(extra)
    }
    // both of the missing page's routes are the missing page, its head included
    expect(read(SITE, "src/routes/404.html/+page.svelte")).toContain("<MissingPage />")
    expect(read(SITE, "src/routes/+error.svelte")).toContain('import Missing from "./404.html/+page.svelte"')
    expect(APP_HEAD.map((t) => t.attrs.rel ?? t.attrs.name)).toEqual(
      expect.arrayContaining(["manifest", "apple-mobile-web-app-capable"]),
    )
    expect(ICON_HEAD.map((t) => t.attrs.rel)).toEqual(["icon", "icon", "apple-touch-icon"])
  })
})

// The pages as built (`npm run build`): checked when a build stands.
const OUT = join(SITE, ".output/public")
describe.skipIf(!existsSync(join(OUT, "index.html")))("the built pages", () => {
  const built = (file: string) => read(OUT, file)
  const SITE_PAGES: [string, (typeof BUILT)[number]][] = [
    ["index.html", "landing"],
    ["404.html", "missing"],
  ]

  for (const [file, name] of SITE_PAGES)
    it(`${file} is the ${name} page from its first byte, its head the table's`, () => {
      const html = built(file)
      const doc = parse(html)
      expect(doc.documentElement.dataset.page).toBe(name)
      const lines = headLines(doc, "none")
      for (const t of pageTags(name)) expect(lines, ofTag(t)).toContain(ofTag(t))
      expect(doc.title).toBe(pageTags(name).flatMap((t) => (t.tag === "title" ? [t.text] : []))[0])
      expect(doc.head.querySelectorAll("link[rel=canonical]")).toHaveLength(name === "missing" ? 0 : 1)
      // what the shell injects
      const inline = [...doc.head.querySelectorAll("script:not([type]):not([src])")].map((s) => s.textContent)
      // no script in the head moves anything (the page transition and the rise are the stylesheet's)
      expect(inline.filter((t) => /pagereveal|viewTransition|rise/.test(t ?? ""))).toEqual([])
      const expectLink = doc.head.querySelector(`link[rel="expect"][href="#${PAGE_END_ID}"]`)
      expect(expectLink?.getAttribute("blocking")).toBe("render")
      // a page that turns with the reader's theme takes the stored one before its first paint
      expect(inline.includes(THEME_HEAD_SCRIPT), "theme").toBe(TURNS_WITH_THEME[name])
      expect(doc.head.querySelector("script[type=speculationrules]")!.textContent).toBe(speculationRules("/"))
      for (const t of ICON_HEAD) {
        const link = doc.head.querySelector(`link[rel="${t.attrs.rel}"][href="/${t.attrs.href}"]`)
        expect(link, t.attrs.href).not.toBeNull()
        expect(existsSync(join(OUT, t.attrs.href))).toBe(true)
      }
      expect(doc.head.querySelectorAll("link[rel=manifest]")).toHaveLength(0)
      // the display face is fetched with the HTML only where the page sets it
      const face = doc.head.querySelector<HTMLLinkElement>(
        'link[rel=preload][as=font][crossorigin][href*="michroma-latin"]',
      )
      if (DISPLAY_FACE[name]) expect(existsSync(join(OUT, face!.getAttribute("href")!))).toBe(true)
      else expect(face).toBeNull()
      expect(doc.body.lastElementChild?.id).toBe(PAGE_END_ID)
      expect(html.match(/name="robots" content="([^"]+)"/g)).toHaveLength(1)
      expect(html).toContain(name === "missing" ? 'name="robots" content="noindex"' : 'content="index, follow"')
    })

  it("gives the landing's sitemap address its page, and every file the plugin emits", async () => {
    for (const [loc] of [...built("sitemap.xml").matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => [m[1]])) {
      const path = new URL(loc).pathname.replace(/^\/|\/$/g, "")
      if (pageOf(`/${path}`) === "landing") expect(existsSync(join(OUT, path, "index.html")), loc).toBe(true)
    }
    for (const [name, body] of Object.entries(await siteFileList())) {
      // a section's embed is rewritten after the build with the lede its own
      // page prints (`build/postbuild.mjs`): held to standing, not to bytes
      if (name.startsWith("embed/")) expect(existsSync(join(OUT, name)), name).toBe(true)
      else expect(readFileSync(join(OUT, name)).equals(Buffer.from(body)), name).toBe(true)
    }
  })
})
