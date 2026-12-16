// Every docs example as a reader takes it and Run compiles it: each card
// of every pack as the page gives it, and every snippet the docs' modules
// write, read where it stands. Each is Svelte (never another framework's
// notation), compiles in every styling system, imports the kit names it
// renders, binds every name it reads, elides nothing and asks for no file
// the site lacks. The source panel itself is held by
// `tests/site/source.spec.ts`.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs"
import { join } from "node:path"
import { cleanup, render } from "@testing-library/svelte"
import { parse } from "svelte/compiler"
import ts from "typescript"
import { beforeAll, describe, expect, it, vi } from "vitest"
import { world } from "@dither-ui/kit/testing/world.ts"
import { kitNamesIn } from "@/shared/lib/add-command"
import { restyleSvelte, STYLINGS } from "@/shared/lib/restyle"
import { headingOf } from "@/pages/docs/groups"
import { loadPack } from "@/pages/docs/pack-loaders"
import { PACK_NAMES, PACKS } from "@/pages/docs/packs"
import { SECTION_IDS } from "@/pages/docs/pages"
import { type Compile, compiler } from "@/widgets/source/model/compile"
import { KIT_ENTRY, loadKitIndex } from "@/widgets/source/model/files"
import { asSvelte, snippetKind } from "@/widgets/source/model/snippet"
import { stripMeta } from "../../build/catalog"
import { kitFiles } from "../../build/kit-sources"
import { siteFileList } from "../../build/site-files"
import { CARD_CODES } from "./card-codes"
import PackShown from "./PackShown.svelte"

// Every card stands as a mark of the code it is given (`CardMark.svelte`).
vi.mock("../../src/pages/docs/DemoCard.svelte", async () => ({ default: (await import("./CardMark.svelte")).default }))

const KIT = await kitFiles()
const kitPaths = KIT.map((f) => f.file)
const read = (file: string) => readFileSync(KIT.find((f) => f.file === file)!.path, "utf8")
const KIT_NAMES = new Set((await loadKitIndex(async (f) => read(f), kitPaths, KIT_ENTRY)).keys())

const DOCS = join(process.cwd(), "src/pages/docs")
/** The docs' example components (`<pack>/examples/<id>.svelte`): each a
 * snippet whole, the very file a reader takes. */
const EXAMPLE_FILE = /\/docs\/[\w-]+\/examples\/[\w-]+\.svelte$/

const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((n) => {
    const p = join(dir, n)
    return statSync(p).isDirectory() ? files(p) : /\.(ts|svelte)$/.test(n) ? [p] : []
  })
const here = (file: string) => file.slice(process.cwd().length + 1)

/** A literal that holds markup; HTML (a void tag left open: an embed code,
 * a page that links the kit's stylesheet) and XML (a document under its
 * namespace: the sitemap) are no component. */
const isMarkup = (text: string) =>
  /<[A-Za-z]/.test(text) && !/<(img|link|br|hr|meta|input)\b[^>]*[^/]>|\sxmlns=/.test(text)

/** Every literal of the docs' modules that holds markup, as its source
 * writes it (a template's holes `${…}`): in a module's code, in a
 * component's scripts and in its template's expressions; and every
 * example component whole (`whole`). */
function docsLiterals(): { file: string; text: string; whole?: boolean }[] {
  const out: { file: string; text: string; whole?: boolean }[] = []
  for (const file of files(DOCS)) {
    const text = readFileSync(file, "utf8")
    if (EXAMPLE_FILE.test(file)) {
      // as its card gives it: without the meta the catalog reads (`stripMeta`)
      out.push({ file, text: stripMeta(text, file), whole: true })
      continue
    }
    if (file.endsWith(".ts")) {
      const visit = (node: ts.Node): void => {
        if (ts.isNoSubstitutionTemplateLiteral(node) || ts.isTemplateExpression(node) || ts.isStringLiteral(node)) {
          const said = node.getText().slice(1, -1)
          if (isMarkup(said)) out.push({ file, text: said })
        }
        ts.forEachChild(node, visit)
      }
      visit(ts.createSourceFile(file, text, ts.ScriptTarget.ESNext, true))
      continue
    }
    // a component: every literal of its scripts and its template, by the place the parser gives it
    const walk = (node: unknown): void => {
      if (!node || typeof node !== "object") return
      if (Array.isArray(node)) return node.forEach(walk)
      const n = node as { type?: string; start?: number; end?: number; value?: unknown }
      if (
        (n.type === "TemplateLiteral" || (n.type === "Literal" && typeof n.value === "string")) &&
        n.end! > n.start!
      ) {
        const said = text.slice(n.start! + 1, n.end! - 1)
        if (isMarkup(said)) out.push({ file, text: said })
        if (n.type === "Literal") return
      }
      for (const [k, v] of Object.entries(n)) if (k !== "parent" && k !== "loc") walk(v)
    }
    walk(parse(text, { modern: true }))
  }
  return out
}

/** Every snippet of the docs' modules that is a component (an example's,
 * a Handbook block's, a doc comment's), read out of the source with what a
 * template interpolates as a stand-in. */
function docsSnippets(): { file: string; where: string; code: string }[] {
  const out: { file: string; where: string; code: string }[] = []
  for (const { file, text, whole } of docsLiterals()) {
    if (whole) {
      out.push({ file, where: here(file), code: text })
      continue
    }
    // a hole on a line of its own declares the snippet's data; one inside a line is a name
    let filled = ""
    let hole = 0
    for (let i = 0; i < text.length; i++) {
      if (text[i] !== "$" || text[i + 1] !== "{" || text[i - 1] === "\\") {
        filled += text[i]
        continue
      }
      let j = i + 2
      for (let depth = 1; depth; j++) depth += text[j] === "{" ? 1 : text[j] === "}" ? -1 : 0
      const own = /(^|\n)$/.test(filled) && /^(\n|$)/.test(text.slice(j))
      filled += own ? `const data${hole++} = [0]` : "x"
      i = j - 1
    }
    const code = filled.replace(/\\([\s\S])/g, (_, c: string) => (c === "n" ? "\n" : c)).replace(/…/g, "etc")
    const kind = snippetKind(code)
    const bare = code.replace(/<!--[\s\S]*?-->/g, "")
    if ((kind !== "file" && kind !== "fragment") || bare.indexOf(">", bare.lastIndexOf("<")) < 0) continue
    out.push({ file, where: `${here(file)}: ${code.trim().split("\n")[0].slice(0, 60)}`, code })
  }
  return out
}

/** Other frameworks' notations no docs snippet carries: Vue's template
 * (its blocks, directives, bindings, listeners and interpolation) and
 * Solid's JSX (its imports, signals, class prop and comments). */
const VUE =
  /from ["']vue["']|<script setup|<template[\s>]|\sv-[a-z]+(?=[\s=>:.])|(?<![=(])\{\{|\s@[a-z][\w.:-]*=|\s:[a-z][\w-]*=["']/
const SOLID = /from ["']solid-js(?:\/\w+)?["']|\bcreateSignal\(|\sclassName=|\{\/\*/

type DocsExample = { where: string; code: string; svelte: string }

/** Every example a docs card gives its source panel, as the page gives it,
 * that Run renders: a component by the panel's own rule (`snippetKind`: a
 * fragment or a file, never a command, a module or a stylesheet), named
 * `<section>:<n>` (its section, its place there), with the Svelte file Run
 * compiles. */
async function docsExamples(): Promise<{ examples: DocsExample[]; others: number; strays: string[] }> {
  CARD_CODES.length = 0
  const roots: HTMLElement[] = []
  // a pack's sections, each its nav item's: its id, its heading and its
  // shell (the page shows one at a time, so a pack's order is its own)
  const strays: string[] = []
  const byId = (a: { id: string }, b: { id: string }) => a.id.localeCompare(b.id)
  try {
    for (const name of PACK_NAMES) {
      const ids = PACKS[name].map((i) => i.id)
      const pack = await loadPack(ids[0])
      const root = render(PackShown, { props: { pack: pack!, ids } }).container
      const shown = [...root.querySelectorAll<HTMLElement>(":scope > section")].map((s) => ({
        id: s.id,
        heading: s.querySelector("h2")?.textContent,
        shell: s.classList.contains("mt-16") && s.classList.contains("scroll-mt-24"),
      }))
      const named = PACKS[name].map((item) => ({ id: item.id, heading: headingOf(item), shell: true }))
      const said = (list: typeof shown) => JSON.stringify(list.sort(byId))
      if (said(shown) !== said(named)) strays.push(`${name} shows ${said(shown)}; its nav ${said(named)}`)
      roots.push(root)
    }
    const examples: DocsExample[] = []
    let others = 0
    const seen = new Map<string, number>()
    for (const root of roots)
      for (const mark of root.querySelectorAll<HTMLElement>("i[data-example]")) {
        const code = CARD_CODES[Number(mark.dataset.example)]
        const section = mark.closest("section[id]")?.id ?? "?"
        const n = seen.get(section) ?? 0
        seen.set(section, n + 1)
        const kind = snippetKind(code)
        if (kind !== "file" && kind !== "fragment") {
          others++
          continue
        }
        examples.push({ where: `${section}:${n}`, code, svelte: asSvelte(code, KIT_NAMES) })
      }
    return { examples, others, strays }
  } finally {
    cleanup()
  }
}

/** The window's own names that read as an example's state or handler
 * (`open`, `name`, `confirm`): an example that means the window says
 * `window.open`, so a bare one is a name the example forgot to declare. */
const WINDOW_OWN = new Set(
  "name open close closed status confirm find print stop event top parent self length origin focus blur scroll frames opener external".split(
    " ",
  ),
)

/** The names a file reads and never binds, as TypeScript's checker finds
 * them over the browser's own globals (the DOM and the language's) in what
 * Svelte's compiler makes of it (its script and its template's expressions,
 * one module): one program for every file, the modules it imports left
 * unresolved, so what an import binds stands and only a name nothing binds
 * is reported, with any of the window's own names it reads bare. */
function freeNames(sources: Map<string, string>): Map<string, string[]> {
  const options: ts.CompilerOptions = {
    allowJs: true,
    checkJs: true,
    target: ts.ScriptTarget.ESNext,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    lib: ["lib.esnext.d.ts", "lib.dom.d.ts", "lib.dom.iterable.d.ts"],
    types: [],
    noEmit: true,
    skipLibCheck: true,
  }
  const host = ts.createCompilerHost(options)
  const getSourceFile = host.getSourceFile
  host.getSourceFile = (name, lang, ...rest) =>
    sources.has(name) ? ts.createSourceFile(name, sources.get(name)!, lang, true) : getSourceFile(name, lang, ...rest)
  const fileExists = host.fileExists
  host.fileExists = (name) => sources.has(name) || fileExists(name)
  const program = ts.createProgram([...sources.keys()], options, host)
  // "Cannot find name", "did you mean", "no value exists in scope for the shorthand property"
  const UNBOUND = new Set([2304, 2552, 2580, 2581, 2582, 2583, 2584, 2591, 2592, 2593, 2662, 2663, 18004])
  const checker = program.getTypeChecker()
  const windows = (node: ts.Node, found: string[]): void => {
    const p = node.parent
    const named =
      !p ||
      (ts.isPropertyAccessExpression(p) && p.name === node) ||
      (ts.isBindingElement(p) && p.propertyName === node) ||
      ts.isPropertyAssignment(p)
    if (ts.isIdentifier(node) && WINDOW_OWN.has(node.text) && !named) {
      const symbol = ts.isShorthandPropertyAssignment(p)
        ? checker.getShorthandAssignmentValueSymbol(p)
        : checker.getSymbolAtLocation(node)
      const decls = symbol?.declarations ?? []
      if (decls.length && decls.every((d) => program.isSourceFileDefaultLibrary(d.getSourceFile())))
        found.push(node.text)
    }
    ts.forEachChild(node, (child) => windows(child, found))
  }
  const out = new Map<string, string[]>()
  for (const name of sources.keys()) {
    const file = program.getSourceFile(name)!
    const found = program
      .getSemanticDiagnostics(file)
      .filter((d) => UNBOUND.has(d.code))
      .map((d) => ts.flattenDiagnosticMessageText(d.messageText, " ").match(/'([^']+)'/)?.[1] ?? "?")
    windows(file, found)
    if (found.length) out.set(name, [...new Set(found)])
  }
  return out
}

/** The root-relative addresses a file asks for: every string it holds that
 * is a path to a file (`"/sprites.webp"`), comments of either kind aside. */
const addresses = (svelte: string): string[] =>
  [
    ...svelte
      .replace(/<!--[\s\S]*?-->|\/\*[\s\S]*?\*\/|(^|[^:])\/\/[^\n]*/g, "$1")
      .matchAll(/["'`](\/[\w./-]+\.\w+)["'`]/g),
  ].map((m) => m[1])

/** An elision the reader would fill in: a `…` standing for code (a word of
 * its own or its start, outside a string and a comment), or `...` closing a
 * list, in the code Svelte's compiler makes of the file (its markup's copy
 * is strings there). An ellipsis a string or a word ends with ("Loading…")
 * is copy. */
function elisions(js: string): string[] {
  const file = ts.createSourceFile("e.js", js, ts.ScriptTarget.ESNext, true, ts.ScriptKind.JS)
  const text = js.split("")
  const blank = (from: number, to: number) => {
    for (let i = from; i < to; i++) text[i] = " "
  }
  const visit = (node: ts.Node): void => {
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node) || ts.isTemplateLiteralToken(node))
      blank(node.getStart(), node.getEnd())
    for (const r of ts.getLeadingCommentRanges(js, node.getFullStart()) ?? []) blank(r.pos, r.end)
    ts.forEachChild(node, visit)
  }
  visit(file)
  return [...text.join("").matchAll(/(?:^|[^\p{L}\p{N}_])(…[^\n]{0,20})|(\.\.\.\s*[\]})])/gmu)].map((m) =>
    (m[1] ?? m[2]).trim(),
  )
}

let compile: Compile
let svelteJs: (source: string) => string
beforeAll(async () => {
  compile = await compiler()
  const { compile: svelteCompile } = await import("svelte/compiler")
  svelteJs = (source) => svelteCompile(source, { filename: "Example.svelte", generate: "client", runes: true }).js.code
}, 60000)

describe("the docs' snippets", () => {
  it("compiles every docs snippet's Svelte file, in every styling system", () => {
    const failures: string[] = []
    const snippets = docsSnippets()
    for (const { file, where, code } of snippets) {
      const svelte = asSvelte(code, KIT_NAMES)
      // what a reader gets stands in their app: every kit component it
      // renders is imported, and nothing of this site's own is called
      const imported = new Set(
        [...svelte.matchAll(/import\s+(?:type\s+)?\{([^}]*)\}\s+from/g)].flatMap((i) =>
          i[1].split(",").map((n) =>
            n
              .trim()
              .split(/\s+as\s+/)
              .pop()!,
          ),
        ),
      )
      const loose = [...new Set([...svelte.matchAll(/<([A-Z][A-Za-z0-9]*)/g)].map((t) => t[1]))].filter(
        (t) => KIT_NAMES.has(t) && !imported.has(t),
      )
      if (loose.length) failures.push(`${where} renders ${loose.join(", ")} without importing it`)
      const own = /\b(assetPath|routePath)\(/.exec(svelte)
      if (own) failures.push(`${where} calls the site's own ${own[1]}`)
      // a note in the markup is a comment of the markup, or it prints
      const markup = svelte.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, "")
      const said = markup.split("\n").find((l) => l.trim().startsWith("// "))
      if (said) failures.push(`${where} prints a note as text: ${said.trim()}`)
      for (const system of STYLINGS)
        try {
          compile("Example.svelte", restyleSvelte(svelte, system, "Example").code)
        } catch (e) {
          failures.push(`${here(file)} (${system}): ${(e as Error).message}`)
        }
    }
    expect(snippets.length).toBeGreaterThan(310)
    expect(failures).toEqual([])
  }, 300000)

  it("writes every docs snippet in Svelte, never in another framework's notation", () => {
    const literals = docsLiterals()
    const other = literals.flatMap(({ file, text }) => {
      const found = VUE.exec(text) ?? SOLID.exec(text)
      return found ? [`${here(file)}: ${found[0].trim()} in ${text.slice(0, 60)}`] : []
    })
    expect(literals.length).toBeGreaterThan(310)
    expect(other).toEqual([])
    // the patterns read each form they name, and Svelte's own pass
    for (const said of [
      'import { ref } from "vue"',
      "<template>",
      '<p v-if="ok" />',
      "{{ name }}",
      '<b @click="go" />',
      '<b :size="2" />',
    ])
      expect(VUE.test(said), said).toBe(true)
    for (const said of ['import { createSignal } from "solid-js"', '<b className="a" />', "{/* note */}"])
      expect(SOLID.test(said), said).toBe(true)
    const svelte = '<b style:color="red" class="a" onclick={go} {...rest} slots={{ a }} />\n<!-- note -->'
    expect(VUE.test(svelte) || SOLID.test(svelte)).toBe(false)
  })

  it("runs every docs example as written, each pack's sections its nav's: every name bound, nothing elided, no asset the site lacks", async () => {
    const w = world()
    vi.stubGlobal("scrollTo", vi.fn())
    vi.stubGlobal("matchMedia", (query: string) => ({
      matches: false,
      media: query,
      addEventListener() {},
      removeEventListener() {},
    }))
    const { examples, others, strays } = await docsExamples().finally(() => {
      w.restore()
      vi.unstubAllGlobals()
    })
    expect(strays).toEqual([])
    // every card of the docs, the few that are a command, a module or a stylesheet aside
    expect(examples.length).toBeGreaterThan(290)
    expect(others).toBeLessThan(10)
    // what the site holds: its static files, and those its build writes beside the pages
    const pub = join(process.cwd(), "public")
    const built = await siteFileList()
    const failures: string[] = []
    const js = new Map<string, string>()
    examples.forEach(({ where, svelte }, i) => {
      try {
        js.set(`/examples/${i}.js`, svelteJs(svelte))
      } catch (e) {
        failures.push(`${where} does not compile: ${(e as Error).message.split("\n")[0]}`)
      }
    })
    // the checks themselves: a name nothing binds, the window's own read bare, an elision in code
    js.set("/planted.js", svelteJs("<script>\n  let shown = $state(open)\n</script>\n\n<p>{shown}{missing}</p>"))
    const unbound = freeNames(js)
    expect(unbound.get("/planted.js")).toEqual(["missing", "open"])
    expect(elisions('const a = f(…)\nconst b = [1, ...]\nconst c = "Loading…" // and so on…')).toEqual(["…)", "...]"])
    examples.forEach(({ where, svelte, code }, i) => {
      // what its section's add line names is the kit's
      for (const name of kitNamesIn(code))
        if (!KIT_NAMES.has(name)) failures.push(`${where} puts ${name}, no kit component, on its add line`)
      const free = unbound.get(`/examples/${i}.js`)
      if (free) failures.push(`${where} reads what it never declares: ${free.join(", ")}`)
      const out = js.get(`/examples/${i}.js`)
      const cut = out ? elisions(out) : []
      if (cut.length) failures.push(`${where} elides: ${cut.join(" / ")}`)
      for (const path of addresses(svelte))
        if (!existsSync(join(pub, path)) && !(path.slice(1) in built))
          failures.push(`${where} asks for ${path}, which the site does not hold`)
    })
    expect(failures).toEqual([])
  }, 300000)
})

describe("the docs' section packs", () => {
  it("holds every section in one pack, the packs in the sidebar's order", () => {
    expect(PACK_NAMES.flatMap((name) => PACKS[name].map((i) => i.id))).toEqual(SECTION_IDS)
  })

  it("writes every section through DocSection, never a section element of its own", () => {
    // a hand-written `<section id>` once repeated its nav's id and label by
    // hand, and the two could disagree
    for (const file of files(DOCS).filter((f) => f.endsWith(".svelte") && !f.endsWith("/DocSection.svelte"))) {
      const src = readFileSync(file, "utf8")
      expect({ file: here(file), hand: [...src.matchAll(/<section[^>]*\sid=/g)].length }).toEqual({
        file: here(file),
        hand: 0,
      })
      expect({ file: here(file), hand: src.includes('<h2 class="text-lg tracking-tight">') }).toEqual({
        file: here(file),
        hand: false,
      })
    }
  })
})
