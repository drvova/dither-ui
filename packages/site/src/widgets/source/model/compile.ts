// The compiler half of Run: a Svelte component (`.svelte`) or a TypeScript
// module (`.ts`, `.svelte.ts`) turned into something the page can evaluate,
// with Svelte's own compiler (`svelte/compiler`, fetched the first time a
// reader runs: `compiler()`): its types removed, its runes compiled, and its
// imports and exports linked into a plain function body that receives its
// imports from the page. Pure but for that fetch: strings in, strings out;
// `run.ts` evaluates.

/** One problem, located in the file that has it. */
export interface Problem {
  file: string
  line?: number
  column?: number
  message: string
}

export class CompileError extends Error {
  constructor(readonly problems: Problem[]) {
    super(problems.map((p) => `${p.file}${p.line ? ` ${p.line}:${p.column ?? 1}` : ""} ${p.message}`).join("\n"))
  }
}

/** A file ready to evaluate: a function body over `require`, `exports`,
 * `module` and `__meta` (see `evaluate`), and each name it imports by the
 * module it asks for it (a missing one is an error, as it is in a module). */
export interface Compiled {
  file: string
  body: string
  imports: { spec: string; names: string[] }[]
}

/** A file's source in, the same file ready to evaluate out. */
export type Compile = (file: string, source: string) => Compiled

/** The component a TypeScript module is wrapped in, so Svelte's compiler
 * strips its types and compiles its runes as a module script; it is cut
 * from the output. */
const WRAPPER = "__dither_module"

// An ES module's top-level statements as Svelte's printer writes them, each
// from a line's start: `import … from "…";`, `import "…";`, `export …`.
const IMPORT = /^import\s+(?:([^;"'`]*?)\s+from\s+)?(["'])([^"'\n]+)\2;?[ \t]*$/gm
const EXPORT_FROM = /^export\s+(\*|\{[\s\S]*?\})\s+from\s+(["'])([^"'\n]+)\2;?[ \t]*$/gm
const EXPORT_LIST = /^export\s+\{([\s\S]*?)\};?[ \t]*$/gm
const EXPORT_DECL =
  /^export\s+(default\s+)?(async\s+function\*?|function\*?|class|const|let|var)\s+([A-Za-z_$][\w$]*)/gm
const EXPORT_DEFAULT = /^export\s+default\s+/gm

/** `a, b as c` as `[name, alias]` pairs. */
const specifiers = (list: string): [string, string][] =>
  list
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s) => {
      const [name, as] = s.split(/\s+as\s+/).map((x) => x.trim())
      return [name, as ?? name]
    })

const live = (exported: string, read: string) =>
  `Object.defineProperty(exports, ${JSON.stringify(exported)}, { enumerable: true, configurable: true, get: () => ${read} });`

/** A compiled ES module as a function body: every import a `require`, every
 * export a live getter on `exports` (defined first, so a module read
 * through a cycle reads what it has made so far), `import.meta` read from
 * `__meta`. */
export function linkModule(file: string, code: string): Compiled {
  const imports: Compiled["imports"] = []
  const head: string[] = []
  let n = 0
  let body = code.replace(IMPORT, (_, clause: string | undefined, __, spec: string) => {
    const names: string[] = []
    const mod = `__import${n++}`
    const lines = [`const ${mod} = require(${JSON.stringify(spec)});`]
    for (const part of (clause ?? "").match(/\*\s+as\s+[\w$]+|\{[\s\S]*?\}|[\w$]+/g) ?? []) {
      if (part.startsWith("*")) lines.push(`const ${part.split(/\s+/).pop()} = ${mod};`)
      else if (part.startsWith("{"))
        for (const [name, local] of specifiers(part.slice(1, -1))) {
          names.push(name)
          lines.push(`const ${local} = ${mod}[${JSON.stringify(name)}];`)
        }
      else {
        names.push("default")
        lines.push(`const ${part} = ${mod}.default;`)
      }
    }
    imports.push({ spec, names })
    return lines.join(" ")
  })
  body = body.replace(EXPORT_FROM, (_, what: string, __, spec: string) => {
    const mod = `__import${n++}`
    const load = `const ${mod} = require(${JSON.stringify(spec)});`
    if (what === "*") {
      imports.push({ spec, names: [] })
      return `${load} for (const k of Object.keys(${mod})) if (k !== "default" && !(k in exports)) ${live("k", `${mod}[k]`).replace('"k"', "k")}`
    }
    const names = specifiers(what.slice(1, -1))
    imports.push({ spec, names: names.map(([name]) => name) })
    return [load, ...names.map(([name, as]) => live(as, `${mod}[${JSON.stringify(name)}]`))].join(" ")
  })
  body = body.replace(EXPORT_LIST, (_, list: string) => {
    for (const [local, as] of specifiers(list)) head.push(live(as, local))
    return ""
  })
  body = body.replace(EXPORT_DECL, (_, isDefault: string | undefined, kind: string, name: string) => {
    head.push(live(isDefault ? "default" : name, name))
    return `${kind} ${name}`
  })
  body = body.replace(EXPORT_DEFAULT, () => "exports.default = ")
  body = body.replace(/\bimport\.meta\b/g, "__meta")
  return { file, body: `${head.join("\n")}\n${body}`, imports }
}

let loading: Promise<Compile> | null = null

/** Svelte's compiler, fetched once. */
export function compiler(): Promise<Compile> {
  loading ??= import("svelte/compiler").then(({ compile }) => (file: string, source: string): Compiled => {
    const module = !file.endsWith(".svelte")
    let code: string
    try {
      code = compile(module ? `<script module lang="ts">\n${source}\n</script>` : source, {
        filename: module ? `${WRAPPER}.svelte` : file,
        generate: "client",
        // a component's own <style> comes with it, scoped
        css: "injected",
        runes: true,
      }).js.code
    } catch (e) {
      const err = e as { message: string; start?: { line: number; column: number } }
      throw new CompileError([
        {
          file,
          // a module was compiled one line down, inside its wrapper
          line: err.start ? err.start.line - (module ? 1 : 0) : undefined,
          column: err.start ? err.start.column + 1 : undefined,
          message: err.message.split("\n")[0].replace(/\s*https:\/\/svelte\.dev\/\S+$/, ""),
        },
      ])
    }
    if (module) code = code.slice(0, code.indexOf(`export default function ${WRAPPER}(`))
    return linkModule(file, code)
  })
  loading.catch(() => (loading = null))
  return loading
}

/** Short stable hash (FNV-1a): scope ids for compiled styles. */
export function hashId(text: string): string {
  let h = 0x811c9dc5
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193)
  return (h >>> 0).toString(36)
}

/** A stylesheet's selectors (each rule's prelude, at-rules aside) rewritten
 * by `each`; declarations and comments stay as written. */
function selectors(css: string, each: (selector: string) => string): string {
  let out = ""
  let depth = 0
  let start = 0
  for (let i = 0; i < css.length; i++) {
    const ch = css[i]
    if (ch === "/" && css[i + 1] === "*") {
      const end = css.indexOf("*/", i + 2)
      i = end < 0 ? css.length : end + 1
      continue
    }
    if (ch === "{") {
      // Comments in a prelude are dropped: the rewritten copy is for the page.
      const head = css
        .slice(start, i)
        .replace(/\/\*[\s\S]*?\*\//g, "")
        .trim()
      out += head.startsWith("@") || depth > 1 ? `\n${head} ` : `\n${head.split(",").map(each).join(", ")} `
      out += "{"
      depth++
      start = i + 1
    } else if (ch === "}") {
      out += css.slice(start, i + 1)
      depth = Math.max(0, depth - 1)
      start = i + 1
    } else if (ch === ";" && depth === 0) {
      out += css.slice(start, i + 1)
      start = i + 1
    }
  }
  return out + css.slice(start)
}

/** A tokens stylesheet scoped to one element: `:root`/`html` rules apply to
 * the scope, `.dark` rules to the scope under `html.dark`, anything else
 * inside the scope — so an edited theme.css restyles one preview only, and
 * an example's own stylesheet styles its own preview only. */
export function scopeTokens(css: string, scope: string): string {
  return selectors(css, (sel) => {
    const x = sel.trim()
    if (x === ":root" || x === "html") return scope
    if (x === ".dark" || x === "html.dark" || x === ":root.dark") return `.dark ${scope}`
    if (x.startsWith(".dark ")) return `.dark ${scope} ${x.slice(6)}`
    return `${scope} ${x}`
  })
}

/** CSS Modules the runner's way: every class a selector names renamed with
 * the scope id, and the map from the names the file reads (`styles.name`)
 * to the ones in the sheet. */
export function cssModule(css: string, id: string): { css: string; map: Record<string, string> } {
  const map: Record<string, string> = {}
  const out = selectors(css, (sel) =>
    sel.trim().replace(/\.(-?[A-Za-z_][\w-]*)/g, (_, name: string) => `.${(map[name] = `${name}_${id}`)}`),
  )
  return { css: out, map }
}

/** Modules still being evaluated: one of them read through an import cycle
 * has not made all its exports yet. */
const PENDING = new WeakSet<object>()

/** Evaluate a compiled body. `load` returns a module's exports for an import
 * specifier; `meta` stands in for `import.meta`; `exports` is the object the
 * file fills (given by the caller when a cycle may read it half made). */
export function evaluate(
  compiled: Compiled,
  load: (spec: string) => Record<string, unknown>,
  meta: Record<string, unknown> = { env: {} },
  exports: Record<string, unknown> = {},
): Record<string, unknown> {
  const wanted = new Map(compiled.imports.map((i) => [i.spec, i.names]))
  const require = (spec: string) => {
    const mod = load(spec)
    for (const name of wanted.get(spec) ?? [])
      if (!(name in mod) && !PENDING.has(mod))
        throw new SyntaxError(`The module "${spec}" does not provide an export named "${name}"`)
    return mod
  }
  const module = { exports }
  PENDING.add(exports)
  try {
    new Function(
      "require",
      "exports",
      "module",
      "__meta",
      `${compiled.body}\n//# sourceURL=dither-run:///${compiled.file}`,
    )(require, exports, module, meta)
  } finally {
    PENDING.delete(exports)
  }
  return module.exports
}
