// The app's layers, held by construction (`src/AGENTS.md`): imports flow
// down, pages → widgets → features → entities → shared, never up, never
// sideways into another slice of the same layer, never past a slice's
// public entry, and no module reaches itself again through what it
// imports, types included. A part imports another part by its file: a
// `.svelte` file, a runes module (`.svelte.ts`) and any module bound to
// Svelte through what it imports are entered where they stand; a slice's
// `index.ts` exports only its framework-free modules, and is how another
// slice reaches them.
// Read the way the workspace's spec reads every package's imports
// (TypeScript's own pre-processor, a part's scripts alone), so an
// `import` inside a snippet's string is text.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs"
import { dirname, join, relative, resolve } from "node:path"
import { describe, expect, it } from "rstack/test"
import ts from "typescript"

const SRC = join(import.meta.dirname, "../src")

/** The layers, highest first. `app` is one slice; `shared` is segments, not
 * slices, so its parts may use each other. Both are taken file by file.
 * What stands at the tree's top (the entries, the shell, `app.html`,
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

/** A slice's framework-free entries: `index.ts` unless named here (its
 * parts and runes modules are entered by their file). A second entry keeps a heavy module out of the pages that load
 * the index: the bundler places a module by the imports that reach it, used
 * or not. */
const ENTRIES: Record<string, readonly string[]> = {
  // A page is entered where the routes, the shell and the build take it, a
  // file each: a barrel keeps every module whose stylesheet it imports, and
  // the landing once loaded the docs through one (`../AGENTS.md`).
  "pages/docs": ["heads.ts", "share-cards.ts", "pages.ts", "pack-loaders.ts", "crawler-files.ts"],
  "pages/play": ["main.ts"],
  // the parts that come later: the landing's route loads the printed ones
  // before a server renders it
  "pages/landing": ["parts.ts"],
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
const DEFAULT_ENTRIES = ["index.ts"]
/** A part or a runes module. */
const PART = /\.svelte(\.ts)?$/
/** Svelte itself, as a package a module imports. */
const SVELTE = /^svelte(\/|$)/

const walk = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(join(dir, e.name)) : /\.(ts|svelte)$/.test(e.name) ? [join(dir, e.name)] : [],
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
  for (const f of [base, `${base}.ts`, join(base, "index.ts")]) if (existsSync(f) && statSync(f).isFile()) return f
  throw new Error(`${relative(SRC, from)}: ${spec} names no file`)
}

/** Every import of every module of the tree, for its types or its values:
 * where it is written and the file it names. */
/** A module's code: a part's scripts alone. */
const codeOf = (file: string) => {
  const text = readFileSync(file, "utf8")
  return file.endsWith(".svelte")
    ? [...text.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]).join("\n")
    : text
}
const IMPORTS = FILES.flatMap((file) => {
  const text = codeOf(file)
  return ts.preProcessFile(text, true, true).importedFiles.flatMap(({ fileName: spec }) => {
    const to = target(file, spec)
    return to ? [{ file, spec, to, at: `${relative(SRC, file)}: ${spec}` }] : []
  })
})

/** The modules a file takes values from (a type alone binds nothing). */
const valuesOf = (file: string) => {
  const source = ts.createSourceFile(file, codeOf(file), ts.ScriptTarget.Latest)
  return source.statements.flatMap((s) => {
    if (ts.isImportDeclaration(s)) {
      const c = s.importClause
      const named = c?.namedBindings
      const value =
        !c ||
        (!c.isTypeOnly &&
          (!!c.name || !named || ts.isNamespaceImport(named) || named.elements.some((e) => !e.isTypeOnly)))
      return value ? [(s.moduleSpecifier as ts.StringLiteral).text] : []
    }
    if (ts.isExportDeclaration(s) && s.moduleSpecifier && !s.isTypeOnly) {
      const named = s.exportClause
      const value = !named || !ts.isNamedExports(named) || named.elements.some((e) => !e.isTypeOnly)
      return value ? [(s.moduleSpecifier as ts.StringLiteral).text] : []
    }
    return []
  })
}

/** The modules bound to Svelte, entered by their file: a part, a runes
 * module, and a module that takes a value from Svelte or from one of them. */
const BOUND = (() => {
  const values = new Map(FILES.map((f) => [f, valuesOf(f)]))
  const memo = new Map<string, boolean>()
  const bound = (f: string, seen: Set<string>): boolean => {
    if (memo.has(f)) return memo.get(f)!
    if (seen.has(f)) return false
    seen.add(f)
    const b =
      PART.test(f) ||
      (values.get(f) ?? []).some((spec) => {
        if (SVELTE.test(spec)) return true
        const to = target(f, spec)
        return !!to && bound(to, seen)
      })
    if (b || seen.size === 1) memo.set(f, b)
    return b
  }
  return new Set(FILES.filter((f) => bound(f, new Set())))
})()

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
    expect(FILES.some((f) => f.endsWith(".svelte"))).toBe(true)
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
      return !BOUND.has(i.to) && !(ENTRIES[`${to.layer}/${to.slice}`] ?? DEFAULT_ENTRIES).includes(to.inner)
    })
    expect(deep.map((i) => i.at)).toEqual([])
  })

  it("keeps a slice's index framework-free: it passes on nothing bound to Svelte", () => {
    const framed = IMPORTS.filter((i) => sliceOf(i.file)?.inner === "index.ts" && BOUND.has(i.to))
    expect(framed.map((i) => i.at)).toEqual([])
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
