// What a page's first load costs a phone, read off the built site: the
// scripts its HTML starts (SvelteKit's entries and every module it
// preloads) and every module they import in turn, gzipped as a host serves
// them. A page's first load is its own page: never the other page, never
// the kit's world engine, model parsers or chart scales for art below the
// first screen (DESIGN.md, Performance): on the landing those come later,
// each a chunk of its own (`pages/landing/Later.svelte`). A budget a little
// above what each measures holds it there: a page that grows past it pulled
// into its first load something it does not show at first. The numbers
// moved with the port: the islands build hydrated only its islands (56 KB
// the landing, 96 to 102 a docs section), and plain SvelteKit (the user's
// call) hydrates the whole page, so its framework, the kit's runtime and the
// page's own components come with it; the Svelte build measured 161.0 KB
// the landing (232 before its heavy engines left its first load) and
// 127.8 KB a docs section, each budget about 2% over.
import { existsSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { gzipSync } from "node:zlib"
import { describe, expect, it } from "vitest"
import { CHUNK_MODULES } from "../../build/chunk-modules.ts"

const SITE = join(import.meta.dirname, "../..")
const OUT = join(SITE, ".output/public")
/** SvelteKit's client output, where the build's own records stay. */
const CLIENT = join(SITE, ".svelte-kit/output/client")

/** KB of gzipped script each page may start with. */
const BUDGET_KB: Record<string, number> = {
  "index.html": 164,
  "docs/button/index.html": 130,
  "docs/area/index.html": 130,
}

/** Every script a page's first load runs: the entries its HTML imports and
 * the modules it preloads, and what they import statically, transitively.
 * A dynamic `import()` in a script is a chunk loaded later, never counted. */
function firstLoad(page: string): string[] {
  const html = readFileSync(join(OUT, page), "utf8")
  const named = [
    ...html.matchAll(/<link[^>]+href="\/([^"]+\.js)"[^>]+rel="modulepreload"/g),
    ...html.matchAll(/<link[^>]+rel="modulepreload"[^>]+href="\/([^"]+\.js)"/g),
    ...html.matchAll(/\bimport\("\/([^"]+\.js)"\)/g),
  ].map((m) => m[1]!)
  const seen = new Set<string>()
  const visit = (file: string) => {
    if (seen.has(file)) return
    seen.add(file)
    const code = readFileSync(join(OUT, file), "utf8")
    for (const [, spec] of code.matchAll(/(?:^|[;}\s])import\s*(?:[\w${},*\s]+from\s*)?["'](\.\.?\/[^"']+)["']/g))
      visit(new URL(spec!, `file:///${file}`).pathname.slice(1))
  }
  named.forEach(visit)
  return [...seen]
}

/** Each chunk's source modules, by its file (`build/chunk-modules.ts`). */
type Chunks = Record<string, string[]>

/** What the landing never loads first: the docs' route, its page and cards,
 * the styling rewriter and the pack table. */
const DOCS_ONLY = [
  /^packages\/site\/src\/routes\/docs\//,
  /^packages\/site\/src\/pages\/docs\/(DocsPage|DemoCard)\.svelte$/,
  /^packages\/site\/src\/pages\/docs\/pack-loaders\.ts$/,
  /^packages\/restyle\/src\//,
]

/** What a docs section never loads first: the landing's route and page. */
const LANDING_ONLY = [/^packages\/site\/src\/routes\/\+page\.svelte$/, /^packages\/site\/src\/pages\/landing\//]

/** What neither first load carries, its art being below the first screen:
 * the kit's world engine in every file it is split into, its model and
 * splat parsers, the assembly, DitherWorld, and the charts. */
const BELOW_THE_FOLD = [
  /^packages\/dither-kit\/src\/engine\/(world[\w-]*|models|splats|assemble)\.ts$/,
  /^packages\/dither-kit\/src\/engine\/models\//,
  /^packages\/dither-kit\/src\/svelte\/(world\/DitherWorld|charts\/AreaChart)\.svelte$/,
  /^packages\/dither-kit\/src\/svelte\/charts\/runtime\/chart-context\.svelte\.ts$/,
]

/** The heavy modules a page's first load carries, as `<chunk>: <module>`,
 * read by what each chunk holds, never by its name. */
function heavyIn(files: string[], chunks: Chunks, heavy: RegExp[]): string[] {
  return files.flatMap((f) => (chunks[f] ?? []).filter((m) => heavy.some((h) => h.test(m))).map((m) => `${f}: ${m}`))
}

const gzipKB = (files: string[]) =>
  files.reduce((n, f) => n + gzipSync(readFileSync(join(OUT, f)), { level: 9 }).length, 0) / 1024

describe.skipIf(!existsSync(join(OUT, "index.html")))("a page's first load", () => {
  for (const [page, budget] of Object.entries(BUDGET_KB))
    it(`${page} starts with at most ${budget} KB of gzipped script`, () => {
      const files = firstLoad(page)
      expect(files.length).toBeGreaterThan(1)
      expect(gzipKB(files)).toBeLessThanOrEqual(budget)
    })

  it("links the stylesheet of every part it shows", () => {
    const sheets = (page: string) =>
      [...readFileSync(join(OUT, page), "utf8").matchAll(/<link[^>]+href="\/([^"]+\.css)"/g)]
        .map((m) => readFileSync(join(OUT, m[1]!), "utf8"))
        .join("\n")
    for (const [page, rules] of [
      ["index.html", [".families-list", ".sec-head", "rise-words-scope", "works-with-scope"]],
      ["docs/button/index.html", [".docs-nav", "@font-face"]],
    ] as const)
      for (const rule of rules) expect(sheets(page), `${page} ${rule}`).toContain(rule)
  })

  it("still prints in its bytes each part whose code comes later", () => {
    const doc = new DOMParser().parseFromString(readFileSync(join(OUT, "index.html"), "utf8"), "text/html")
    for (const art of [
      ".t-world [data-later] canvas",
      ".t-area [data-later] svg.dk-chart",
      ".t-stats-cards [data-later] svg.dk-chart",
      "#build [data-later] canvas",
      "#ask [data-later] svg.dk-chart",
    ])
      expect(doc.querySelector(art), art).not.toBeNull()
  })

  it.skipIf(!existsSync(join(CLIENT, CHUNK_MODULES)))(
    "holds neither the other page nor the kit's heavy engines",
    () => {
      // the build's own record of the modules in every chunk
      const chunks: Chunks = JSON.parse(readFileSync(join(CLIENT, CHUNK_MODULES), "utf8"))
      const landing = firstLoad("index.html")
      const docs = firstLoad("docs/button/index.html")
      // every chunk a first load runs is in the record
      expect([...landing, ...docs].filter((f) => !chunks[f])).toEqual([])
      expect(heavyIn(landing, chunks, [...DOCS_ONLY, ...BELOW_THE_FOLD])).toEqual([])
      expect(heavyIn(docs, chunks, [...LANDING_ONLY, ...BELOW_THE_FOLD])).toEqual([])
    },
  )
})

describe("the first load's guard", () => {
  // The kit's world engine split into files of their own (world-math,
  // world-scene, ...): a chunk named by its hash, or after another module,
  // carries the engine all the same, and a guard by the chunk's name let
  // it through.
  const chunks: Chunks = {
    "_app/immutable/entry/app.a1.js": [".svelte-kit/generated/build/client-optimized/app.js"],
    "_app/immutable/chunks/B2xq.js": [
      "packages/dither-kit/src/engine/world-math.ts",
      "packages/dither-kit/src/engine/world.ts",
    ],
    "_app/immutable/chunks/C3yr.js": ["packages/dither-kit/src/engine/models/obj.ts"],
  }

  it("finds a heavy module in a chunk named after another", () => {
    expect(heavyIn(Object.keys(chunks), chunks, BELOW_THE_FOLD)).toEqual([
      "_app/immutable/chunks/B2xq.js: packages/dither-kit/src/engine/world-math.ts",
      "_app/immutable/chunks/B2xq.js: packages/dither-kit/src/engine/world.ts",
      "_app/immutable/chunks/C3yr.js: packages/dither-kit/src/engine/models/obj.ts",
    ])
    expect(heavyIn(["_app/immutable/entry/app.a1.js"], chunks, BELOW_THE_FOLD)).toEqual([])
  })
})
