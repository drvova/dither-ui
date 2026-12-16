// The app's layers, held by construction (`src/AGENTS.md`): imports flow
// down, pages → widgets → features → entities → shared, never up, never
// sideways into another slice of the same layer, never past a slice's
// public entry, and no module reaches itself again through what it
// imports, types included. Read the way the workspace's spec
// reads every package's imports (TypeScript's own pre-processor), so an
// `import` inside a snippet's string is text.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs"
import { dirname, join, relative, resolve } from "node:path"
import { describe, expect, it } from "rstack/test"
import ts from "typescript"

const SRC = join(import.meta.dirname, "../src")

/** The layers, highest first. `app` is one slice; `shared` is segments, not
 * slices, so its parts may use each other. Both are taken file by file.
 * What stands at the tree's top (the entries, the shell, `app.tsx`,
 * `app.css`, `routes/`) is above them all. */
const LAYERS = ["app", "pages", "widgets", "features", "entities", "shared"] as const
type Layer = (typeof LAYERS)[number]

/** Where one slice of a layer stands on others of the same layer, lowest
 * first: a slice may import a slice of a LOWER rank, and every slice a
 * layer does not name stands at its top. Each rank is a real dependency of
 * the domain, not an exemption. */
const RANKS: Partial<Record<Layer, readonly (readonly string[])[]>> = {
  // A chart and a widget are a frame's two contents; a frame (artboard)
  // holds one; the editor holds the frames; a video is a frame of the
  // editor's document with the frames its reel cuts to.
  entities: [["chart", "widget"], ["artboard"], ["editor"], ["video"]],
  // The frame renderer draws a frame wherever one stands (the canvas, the
  // player, a reel's clip): the one widget the others draw with.
  widgets: [["frame-renderer"]],
}

/** A slice's public entries, its one surface: `index.ts` (or `.tsx`) unless
 * named here. A second entry keeps a heavy module out of the pages that load
 * the index: the bundler places a module by the imports that reach it, used
 * or not. */
const ENTRIES: Record<string, readonly string[]> = {
  // A page is entered where the routes, the shell and the build take it, a
  // file each: a barrel keeps every module whose stylesheet it imports, and
  // the landing once loaded the docs through one (`../AGENTS.md`).
  "pages/docs": [
    "DocsPage.tsx",
    "islands.ts",
    "PageHead.tsx",
    "heads.ts",
    "share-cards.ts",
    "pages.ts",
    "pack-loaders.ts",
    "crawler-files.ts",
  ],
  "pages/landing": ["LandingPage.tsx", "islands.ts", "MissingPage.tsx"],
  "pages/play": ["main.ts"],
  // the frame as code (a chart's, a widget's, and the frame's over the
  // styling rewriter): never reached from what draws a frame (the player,
  // the canvas)
  "entities/chart": ["index.ts", "model/codegen.ts"],
  "entities/widget": ["index.ts", "model/codegen.ts"],
  "entities/artboard": ["index.ts", "code.ts"],
  // the ACP client, the lazily loaded agent panel's alone: never in the
  // Studio's first load
  "features/agent": ["index.ts", "acp.ts"],
}
const DEFAULT_ENTRIES = ["index.ts", "index.tsx"]

const walk = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(join(dir, e.name)) : /\.tsx?$/.test(e.name) ? [join(dir, e.name)] : [],
  )
const FILES = walk(SRC)

/** The file an import names inside `src/`, its extension or index found as
 * the bundler finds it; null for a package, or a file outside the tree (the
 * package's own manifest, read for its version, is no layer's). */
function target(from: string, written: string): string | null {
  const spec = written.split("?")[0]
  const base = spec.startsWith("@/")
    ? join(SRC, spec.slice(2))
    : spec.startsWith(".")
      ? resolve(dirname(from), spec)
      : null
  if (!base || relative(SRC, base).startsWith("..")) return null
  for (const f of [base, `${base}.ts`, `${base}.tsx`, join(base, "index.ts"), join(base, "index.tsx")])
    if (existsSync(f) && statSync(f).isFile()) return f
  throw new Error(`${relative(SRC, from)}: ${spec} names no file`)
}

/** Every import of every module of the tree, for its types or its values:
 * where it is written and the file it names. */
const IMPORTS = FILES.flatMap((file) => {
  const text = readFileSync(file, "utf8")
  return ts.preProcessFile(text, true, true).importedFiles.flatMap(({ fileName: spec }) => {
    const to = target(file, spec)
    return to ? [{ file, spec, to, at: `${relative(SRC, file)}: ${spec}` }] : []
  })
})

/** The layer and slice a file stands in, or null above the layers. */
function sliceOf(file: string): { layer: Layer; slice: string; rank: number; inner: string } | null {
  const [top, slice, ...rest] = relative(SRC, file).split("/")
  const layer = LAYERS.find((l) => l === top)
  if (!layer || (!slice && layer !== "app")) return null
  const whole = layer === "app" || layer === "shared"
  const name = whole ? layer : slice
  const ranks = RANKS[layer] ?? []
  const rank = ranks.findIndex((r) => r.includes(name))
  return { layer, slice: name, rank: rank < 0 ? ranks.length : rank, inner: whole ? "" : rest.join("/") }
}

describe("the app's layers", () => {
  it("reads every module of the tree and what it imports", () => {
    expect(FILES.length).toBeGreaterThan(300)
    expect(IMPORTS.length).toBeGreaterThan(1000)
    // every slice a rank names stands
    for (const [layer, ranks] of Object.entries(RANKS))
      for (const slice of ranks.flat()) expect(existsSync(join(SRC, layer, slice)), `${layer}/${slice}`).toBe(true)
  })

  it("imports downward only: never a higher layer, nor the files above the layers", () => {
    const up = IMPORTS.filter((i) => {
      const from = sliceOf(i.file)
      if (!from) return false
      const to = sliceOf(i.to)
      return !to || LAYERS.indexOf(to.layer) < LAYERS.indexOf(from.layer)
    })
    expect(up.map((i) => i.at)).toEqual([])
  })

  it("never imports sideways: another slice of its layer only where it stands lower", () => {
    const sideways = IMPORTS.filter((i) => {
      const from = sliceOf(i.file)
      const to = sliceOf(i.to)
      return from && to && from.layer === to.layer && from.slice !== to.slice && to.rank >= from.rank
    })
    expect(sideways.map((i) => i.at)).toEqual([])
  })

  it("enters another slice only through its public entry", () => {
    for (const [slice, files] of Object.entries(ENTRIES))
      for (const f of files) expect(existsSync(join(SRC, slice, f)), `${slice}/${f}`).toBe(true)
    const deep = IMPORTS.filter((i) => {
      const to = sliceOf(i.to)
      if (!to?.inner) return false
      const from = sliceOf(i.file)
      if (from && from.layer === to.layer && from.slice === to.slice) return false
      return !(ENTRIES[`${to.layer}/${to.slice}`] ?? DEFAULT_ENTRIES).includes(to.inner)
    })
    expect(deep.map((i) => i.at)).toEqual([])
  })

  it("has no cycle: no module reaches itself through what it imports, types included", () => {
    const next = new Map<string, string[]>()
    for (const i of IMPORTS) next.set(i.file, [...(next.get(i.file) ?? []), i.to])
    const done = new Set<string>()
    const path: string[] = []
    const cycles: string[] = []
    const visit = (f: string) => {
      const at = path.indexOf(f)
      if (at >= 0) return void cycles.push([...path.slice(at), f].map((p) => relative(SRC, p)).join(" -> "))
      if (done.has(f)) return
      path.push(f)
      for (const t of next.get(f) ?? []) visit(t)
      path.pop()
      done.add(f)
    }
    for (const f of FILES) visit(f)
    expect(cycles).toEqual([])
  })
})
