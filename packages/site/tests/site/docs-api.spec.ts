// The docs' API tables: each one printed off the kit's own props types
// (`kitTable` over `virtual:dither-props/<Component>`, `build/props.ts`), so a
// prop the kit adds is in its table with no other edit, in Svelte's words.
// What a table adds that is not a prop is said where it is added, and a row
// added that the kit declares fails the page (`kitTable`).
import { readdirSync, readFileSync, statSync } from "node:fs"
import { join, relative } from "node:path"
import { describe, expect, it, vi } from "vitest"
import { kitPropRows } from "../../build/props"
import * as Transition from "@/pages/docs/animations/TransitionSection.svelte"
import * as Poster from "@/pages/docs/backgrounds/PosterSection.svelte"
import type { PropRow } from "@/pages/docs/props-table"
import * as Screens from "@/pages/docs/utils/ScreensSection.svelte"
import { DOCS } from "./docs-api"

const sources = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    return statSync(path).isDirectory() ? sources(path) : path.endsWith(".svelte") ? [path] : []
  })

/** Every docs file that prints a table, and the keys of `API` it prints. */
const PRINTS = new Map(
  sources(DOCS)
    .map((path) => [relative(DOCS, path), readFileSync(path, "utf8")] as const)
    .filter(([, text]) => text.includes("<PropsTable"))
    .map(([file, text]) => [
      file,
      [...text.matchAll(/<PropsTable\s+rows=\{API(?:\.(\w+))?\}\s*\/>/g)].map((m) => m[1] ?? ""),
    ]),
)

/** A part's module script's `API` (the type a `.svelte` import declares
 * knows only its default). */
const apiOf = (part: unknown) => (part as { API: PropRow[] }).API

/** The sections a pack renders whole: their one table each, imported here
 * as a pack imports them. */
const SECTIONS: Partial<Record<string, PropRow[]>> = {
  "animations/TransitionSection.svelte": apiOf(Transition),
  "backgrounds/PosterSection.svelte": apiOf(Poster),
  "utils/ScreensSection.svelte": apiOf(Screens),
}

/** Each file's `API` (its module script's): one table, or its tables by key. */
async function tables(): Promise<Map<string, PropRow[]>> {
  const out = new Map<string, PropRow[]>()
  for (const file of PRINTS.keys()) {
    const API =
      SECTIONS[file] ?? ((await import(join(DOCS, file))) as { API: PropRow[] | Record<string, PropRow[]> }).API
    if (Array.isArray(API)) out.set(`${file} API`, API)
    else for (const [key, rows] of Object.entries(API)) out.set(`${file} ${key}`, rows)
  }
  return out
}

/** Other frameworks' words for what a Svelte reader types otherwise (CSS's
 * own at-rules, selectors and properties set aside). */
const FOREIGN_WORDS =
  /v-model|v-for|v-if|(^|[\s(])[@#:][a-z]|\bslot\b|\bscoped\b|\bemit|teleport|\btemplate\b|JSX\.Element|\bAccessor\b|createSignal/i
const sansCss = (text: string) => text.replace(/@(container|keyframes)\b|:focus-visible\b|\bgrid-template-\w+/g, "")

describe("the docs' API tables", () => {
  it("prints every table it names, each row a prop, its type and its default", async () => {
    const all = await tables()
    expect(all.size).toBeGreaterThan(250)
    for (const [file, keys] of PRINTS)
      for (const key of keys) expect(all.has(`${file} ${key || "API"}`), `${file} API.${key}`).toBe(true)
    for (const [id, rows] of all) {
      expect(rows.length, id).toBeGreaterThan(0)
      for (const row of rows) expect(Object.keys(row).sort(), id).toEqual(["default", "prop", "type"])
    }
  }, 120_000)

  it("says it in Svelte's words: no v-model, event, slot or JSX", async () => {
    for (const [id, rows] of await tables())
      for (const row of rows)
        for (const cell of [row.prop, row.type, row.default])
          expect(FOREIGN_WORDS.test(sansCss(cell)), `${id}: ${cell}`).toBe(false)
  }, 120_000)

  it("prints a prop the kit adds, with no other edit", async () => {
    const file = join(DOCS, "../../../../dither-kit/src/svelte/controls/props.ts")
    const text = readFileSync(file, "utf8")
    const edited = text.replace(
      "type ButtonOwn = {",
      "type ButtonOwn = {\n  /** @docs number (px of wobble) */\n  wobble?: number",
    )
    expect(edited).not.toBe(text)
    const button = kitPropRows(new Map([[file, edited]])).get("DitherButton")!
    expect(button.rows).toContainEqual({ prop: "wobble", type: "number (px of wobble)", default: "" })
    // the Basics page's table, built over the edited kit as the build builds it
    vi.resetModules()
    vi.doMock("virtual:dither-props/DitherButton", () => ({ default: button }))
    const { API } = (await import(join(DOCS, "components/BasicsDocs.svelte"))) as {
      API: Record<string, PropRow[]>
    }
    vi.doUnmock("virtual:dither-props/DitherButton")
    expect(API.button[0]).toEqual({ prop: "wobble", type: "number (px of wobble)", default: "" })
  }, 120_000)
})

describe("the docs' prose", () => {
  /** What a demo itself shows, as its authored snippet has it. */
  const DEMO_TEXT = ["teleported out"]

  it("describes the kit in Svelte's words", () => {
    const said: string[] = []
    for (const file of PRINTS.keys()) {
      const markup = readFileSync(join(DOCS, file), "utf8")
        .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<!--[\s\S]*?-->/g, "")
        // the text between tags, its expressions and blocks set aside
        .replace(/\{[^{}]*\}/g, " ")
      for (const [, text] of markup.matchAll(/>([^<>]+)</g)) {
        const words = text.replace(/\s+/g, " ").trim()
        // a mention (`@ada`) or a channel (`#dither-dev`) is a demo's content
        if (FOREIGN_WORDS.test(sansCss(words).replace(/(^|\s)[@#][\w-]+/g, "")) && !DEMO_TEXT.includes(words))
          said.push(`${file}: ${words}`)
      }
    }
    expect(said).toEqual([])
  })
})
