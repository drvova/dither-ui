// The kit's Svelte layer and the framework-free code under it, held by
// construction: every component file is in the layer's index or is a part
// one there builds on, the index hands on the engine's API whole, and the
// engine imports no framework at all.
import { readdirSync, readFileSync } from "node:fs"
import { dirname, join, normalize } from "node:path"
import { describe, expect, it } from "rstack/test"
import ts from "typescript"

const KIT = join(import.meta.dirname, "../src")
const read = (path: string) => readFileSync(join(KIT, path), "utf8")
const walk = (dir: string): string[] =>
  readdirSync(join(KIT, dir), { withFileTypes: true }).flatMap((e) =>
    e.name === "node_modules" || e.name.startsWith(".")
      ? []
      : e.isDirectory()
        ? walk(`${dir}/${e.name}`)
        : [`${dir}/${e.name}`],
  )

/** What a module imports, as its parser reads it (a snippet's `from "vue"`
 * inside a string is text, not an import); a `.svelte` file's scripts read
 * as one module. */
const importsOf = (text: string) => ts.preProcessFile(text, true, true).importedFiles.map((f) => f.fileName)

/** The files a module reaches by a relative path, from the layer's root. */
const reached = (file: string) =>
  importsOf(read(file))
    .filter((from) => from.startsWith("."))
    .map((from) => normalize(join(dirname(file), from)))

const layer = walk("svelte").filter((f) => /\.(ts|svelte)$/.test(f))
const components = layer.filter((f) => f.endsWith(".svelte"))

describe("the Svelte layer", () => {
  it("holds components", () => {
    expect(components.length).toBeGreaterThan(250)
  })

  it("exports every component file from its index, or builds it into what is", () => {
    const exported = new Set(reached("svelte/index.ts"))
    const parts = new Set(layer.flatMap(reached))
    expect(components.filter((c) => !exported.has(c) && !parts.has(c))).toEqual([])
  })

  it("hands on the engine's API whole", () => {
    expect(read("svelte/index.ts")).toContain('export * from "../engine/api.ts"')
  })
})

describe("the engine", () => {
  it("imports no framework: every module of it is shared by the layers", () => {
    const framed = [...walk("engine"), "tailwind/lib.ts", "tailwind/control.ts"]
      .filter((f) => f.endsWith(".ts"))
      .flatMap((f) =>
        importsOf(read(f))
          .filter((from) => /^(vue|@vue\/|solid-js|svelte)(\/|$)/.test(from) || /\.(vue|svelte|tsx)$/.test(from))
          .map((from) => `${f} imports ${from}`),
      )
    expect(framed).toEqual([])
  })

  it("reaches no deleted module through its public API", () => {
    const missing = importsOf(read("engine/api.ts")).filter(
      (from) => !walk("engine").includes(`engine/${from.slice(2)}.ts`),
    )
    expect(missing).toEqual([])
  })
})
