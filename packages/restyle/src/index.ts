// The rewriter: Tailwind-classed code in the reader's styling system (no
// framework is loaded here; the reader's own choice of system lives in the
// site). `restyle` rewrites a snippet so the same look is written in vanilla
// CSS (a stylesheet the file imports) or CSS Modules, from the declarations
// Tailwind's compiler gives each class (`virtual-dither-utilities`, built by
// `utility-map.ts`). Classes the map does not know stay classes — the kit's
// own stylesheet covers them. What is shared by any markup (compiling
// classes, naming styles, a class binding's literals, the emitted sheet) is
// apart from what reads one markup (`restyleSvelte`: Svelte files;
// `restyleJsx`: JSX tags), and `restyle` picks the reader.
import UTILITIES from "virtual-dither-utilities"

export type UtilityRule = { chain: string[]; decl: [string, string][] }
export type UtilityMap = {
  order: Record<string, number>
  rules: Record<string, UtilityRule[]>
  props: Record<string, string>
}

export const STYLINGS = ["tailwind", "css", "modules"] as const
export type Styling = (typeof STYLINGS)[number]
export const STYLING_LABELS: Record<Styling, string> = {
  tailwind: "Tailwind",
  css: "CSS",
  modules: "Modules",
}
export const isStyling = (v: unknown): v is Styling => STYLINGS.includes(v as Styling)

/* ------------------------------ compiling classes ------------------------- */

type Compiled = {
  /** Declarations per variant chain (`[]` is the element itself), in cascade order. */
  chains: { chain: string[]; decl: [string, string][] }[]
  /** Classes the map does not know, or the target cannot express — kept as classes. */
  rest: string[]
}

const TW_VAR = "var(--tw-"
/** Tailwind's guard around a `color-mix()` value: every browser the kit
 * supports passes it, so the value joins its rule and the fallback before
 * it is overridden. */
const COLOR_MIX = "@supports (color: color-mix(in lab, red, red))"

/** `var(--tw-x, fallback)` → the value the chain gives `--tw-x`, the
 * registered initial, or the fallback; Tailwind's internals never reach the
 * output. */
function resolveVars(value: string, lookup: (name: string) => string | undefined): string {
  // Each pass replaces the first reference; a ring with an offset nests a dozen.
  for (let from = 0, pass = 0; pass < 256; pass++) {
    const at = value.indexOf(TW_VAR, from)
    if (at < 0) return value
    let depth = 0
    let comma = -1
    let end = -1
    for (let i = at + 3; i < value.length; i++) {
      const c = value[i]
      if (c === "(") depth++
      else if (c === ")") {
        if (--depth === 0) {
          end = i
          break
        }
      } else if (c === "," && depth === 1 && comma < 0) comma = i
    }
    if (end < 0) return value
    const name = value.slice(at + 4, comma < 0 ? end : comma).trim()
    const fallback = comma < 0 ? undefined : value.slice(comma + 1, end).trim()
    const found = lookup(name) ?? fallback
    // An input nothing sets stays, and the search moves past it.
    if (found === undefined) from = end + 1
    else value = value.slice(0, at) + found + value.slice(end + 1)
  }
  return value
}

const NUMBER = /^-?\d*\.?\d+$/

/** `calc(0.25rem * 4)` → `1rem`, `calc(10 * -1)` → `-10`, no-op shadows gone. */
function simplify(prop: string, value: string): string {
  value = value.replace(
    /calc\((-?\d*\.?\d+)([a-z%]*) \* (-?\d*\.?\d+)\)/g,
    (all, a: string, unit: string, b: string) => {
      if (!NUMBER.test(a) || !NUMBER.test(b)) return all
      const n = Math.round(Number(a) * Number(b) * 1e6) / 1e6
      return `${n}${unit}`
    },
  )
  // Tailwind's gradient inputs are not properties an app transitions.
  if (prop === "transition-property")
    value = value
      .split(/,\s*/)
      .filter((p) => !p.startsWith("--tw-"))
      .join(", ")
  if (prop === "box-shadow" || prop === "text-shadow") {
    const parts = value.split(/,\s*(?![^(]*\))/).filter((p) => p.trim() !== "0 0 #0000")
    value = parts.length ? parts.join(", ") : "none"
  }
  return value
}

/** The declarations a class string stands for, in Tailwind's cascade order. */
export function compileUtilities(tokens: string[], map: UtilityMap = UTILITIES): Compiled {
  const seen = new Set<string>()
  const known: string[] = []
  const rest: string[] = []
  for (const t of tokens) {
    if (!t || seen.has(t)) continue
    seen.add(t)
    ;(map.rules[t] ? known : rest).push(t)
  }
  known.sort((a, b) => map.order[a] - map.order[b])
  const chains = new Map<string, { chain: string[]; decl: Map<string, string> }>()
  for (const t of known)
    for (const rule of map.rules[t]) {
      const chain = rule.chain.filter((c) => c !== COLOR_MIX)
      const key = chain.join("\u0000")
      let entry = chains.get(key)
      if (!entry) chains.set(key, (entry = { chain, decl: new Map() }))
      for (const [k, v] of rule.decl) entry.decl.set(k, v)
    }
  const base = chains.get("")?.decl ?? new Map<string, string>()
  const out: Compiled["chains"] = []
  for (const { chain, decl } of chains.values()) {
    // A variant that only retunes a `--tw-*` input (hover:shadow-color) must
    // carry the element's declaration that reads it.
    if (chain.length)
      for (const [k, v] of base)
        if (!decl.has(k) && [...decl.keys()].some((name) => name.startsWith("--tw-") && v.includes(`var(${name}`)))
          decl.set(k, v)
    const lookup = (name: string) => decl.get(name) ?? (chain.length ? base.get(name) : undefined) ?? map.props[name]
    const resolved: [string, string][] = []
    for (const [k, v] of decl) if (!k.startsWith("--tw-")) resolved.push([k, simplify(k, resolveVars(v, lookup))])
    if (resolved.length) out.push({ chain, decl: resolved })
  }
  return { chains: [...out.filter((c) => !c.chain.length), ...out.filter((c) => c.chain.length)], rest }
}

/* ------------------------------ the rewrite ------------------------------- */

type Named = { name: string; compiled: Compiled }

const camel = (s: string) => s.replace(/[^A-Za-z0-9]+(.)?/g, (_, c?: string) => (c ? c.toUpperCase() : ""))
const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1)

const HINTS: [RegExp, string][] = [
  [/^flex-col$/, "stack"],
  [/^(inline-)?flex$/, "row"],
  [/^(inline-)?grid$/, "grid"],
  [/^(absolute|fixed|inset-0)$/, "layer"],
  [/^relative$/, "frame"],
]

function baseName(tag: string, tokens: string[]): string {
  if (/^[A-Z]/.test(tag)) return lowerFirst(tag.replace(/^Dither/, "")) || "item"
  if (tag === "div" || tag === "span") {
    for (const [re, name] of HINTS) if (tokens.some((t) => re.test(t))) return name
    return tag === "div" ? "box" : "text"
  }
  return camel(tag)
}

class Names {
  /** What a CSS Module is read as: `styles`, unless the file's code
   * already names something so (then `styles2`, and up). */
  readonly module: string
  constructor(code: string) {
    const said = code.replace(/<!--[\s\S]*?-->|\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, "")
    let name = "styles"
    for (let n = 2; new RegExp(`(?<![\\w$.])${name}(?![\\w$])`).test(said); n++) name = `styles${n}`
    this.module = name
  }
  private styles: Named[] = []
  private byKey = new Map<string, string>()
  private used = new Set<string>()
  get all(): Named[] {
    return this.styles
  }
  /** One name per distinct declaration set; collisions count up. */
  claim(wanted: string, compiled: Compiled): string {
    const key = JSON.stringify(compiled.chains)
    const had = this.byKey.get(key)
    if (had) return had
    let name = wanted
    for (let n = 2; this.used.has(name); n++) name = `${wanted}${n}`
    this.used.add(name)
    this.byKey.set(key, name)
    this.styles.push({ name, compiled })
    return name
  }
}

const STRING_RE = /'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)"/g

/** An attribute among a tag's: where it stands, its value's text, whether
 * that is not one plain string (`braces`) and whether it is written as an
 * expression, `name={…}` (`expr`). */
type Attr = { start: number; end: number; value: string; braces: boolean; expr: boolean }

const parseInline = (style: string): [string, string][] =>
  style
    .split(";")
    .map((d) => d.trim())
    .filter(Boolean)
    .map((d) => {
      const k = d.indexOf(":")
      return [d.slice(0, k).trim(), d.slice(k + 1).trim()] as [string, string]
    })
    .filter(([k, v]) => k && v)

type Target = Exclude<Styling, "tailwind">

/** Where a class binding's class strings are: the string literals in class
 * position (the bare expression, array items, object keys, a ternary's arms,
 * the right of `&&`), as offsets. A literal in a condition (`tab === 'grid'`)
 * is a value, never a class. */
function classPositions(expr: string, base = 0, out = new Set<number>()): Set<number> {
  const lead = expr.length - expr.trimStart().length
  const e = expr.trim()
  const at = base + lead
  if (/^(['"])(?:(?!\1)[^\\]|\\.)*\1$/.test(e)) out.add(at)
  else if (/^\[[\s\S]*\]$/.test(e))
    for (const [s, part] of partsOf(e.slice(1, -1))) classPositions(part, at + 1 + s, out)
  else if (/^\{[\s\S]*\}$/.test(e))
    for (const [s, pair] of partsOf(e.slice(1, -1))) {
      const key = pair.trimStart()
      if (/^['"]/.test(key)) out.add(at + 1 + s + pair.length - key.length)
    }
  else {
    const t = topLevel(e)
    if (t.question > 0 && t.colon > t.question) {
      classPositions(e.slice(t.question + 1, t.colon), at + t.question + 1, out)
      classPositions(e.slice(t.colon + 1), at + t.colon + 1, out)
    } else if (t.and > 0) classPositions(e.slice(t.and + 2), at + t.and + 2, out)
  }
  return out
}

/** A comma list's top-level parts with their offsets. */
function partsOf(list: string): [number, string][] {
  const parts: [number, string][] = []
  let depth = 0
  let quote: string | null = null
  let from = 0
  for (let i = 0; i <= list.length; i++) {
    const c = list[i]
    if (quote) {
      if (c === "\\") i++
      else if (c === quote) quote = null
      continue
    }
    if (c === "'" || c === '"' || c === "`") quote = c
    else if (c && "([{".includes(c)) depth++
    else if (c && ")]}".includes(c)) depth--
    if (i === list.length || (c === "," && depth === 0)) {
      if (list.slice(from, i).trim()) parts.push([from, list.slice(from, i)])
      from = i + 1
    }
  }
  return parts
}

/** The expression of a dynamic class binding with its class strings named:
 * each one with known utilities becomes a style, referenced the way the
 * target spells it. */
function nameLiterals(expr: string, names: Names, target: Target): { expr: string; found: boolean } {
  let found = false
  const classes = classPositions(expr)
  const out = expr.replace(STRING_RE, (all, single: string | undefined, double: string | undefined, at: number) => {
    if (!classes.has(at)) return all
    const text = single ?? double ?? ""
    const tokens = text.split(/\s+/).filter(Boolean)
    const compiled = compileUtilities(tokens)
    if (!compiled.chains.length) return all
    found = true
    const first = tokens.find((t) => !compiled.rest.includes(t)) ?? "style"
    const name = names.claim(camel(first), compiled)
    const kept = compiled.rest.join(" ")
    if (target === "modules") return kept ? `${names.module}.${name} + ' ${kept}'` : `${names.module}.${name}`
    return `'${name}${kept ? " " + kept : ""}'`
  })
  return { expr: out, found }
}

/** Where an expression's top-level ternary `?` and `:` and its last
 * top-level `&&` are (-1 when absent): outside strings and brackets, `?.`
 * and `??` not counted. */
function topLevel(e: string): { question: number; colon: number; and: number } {
  const at = { question: -1, colon: -1, and: -1 }
  let depth = 0
  let quote: string | null = null
  for (let i = 0; i < e.length; i++) {
    const c = e[i]
    if (quote) {
      if (c === "\\") i++
      else if (c === quote) quote = null
      continue
    }
    if (c === "'" || c === '"' || c === "`") quote = c
    else if ("([{".includes(c)) depth++
    else if (")]}".includes(c)) depth--
    else if (depth) continue
    else if (c === "?" && e[i + 1] !== "." && e[i + 1] !== "?" && e[i - 1] !== "?") {
      if (at.question < 0) at.question = i
    } else if (c === ":" && at.question >= 0 && at.colon < 0) at.colon = i
    else if (c === "&" && e[i + 1] === "&") at.and = i++
  }
  return at
}

/* ------------------------------ emitters ---------------------------------- */

function cssText(styles: Named[]): string {
  const blocks: string[] = []
  for (const { name, compiled } of styles)
    for (const { chain, decl } of compiled.chains) {
      let selector = `.${name}`
      const ats: string[] = []
      for (const item of chain) item.startsWith("@") ? ats.push(item) : (selector = item.replace(/&/g, selector))
      const inner = decl.map(([k, v]) => `${k}: ${v};`)
      let text = [`${selector} {`, ...inner.map((l) => `  ${l}`), "}"].join("\n")
      for (const at of ats.reverse()) text = [`${at} {`, ...text.split("\n").map((l) => `  ${l}`), "}"].join("\n")
      blocks.push(text)
    }
  return blocks.join("\n")
}

/* ------------------------------ the shared rewrite ------------------------ */

// A file's classes go to a stylesheet it imports (plain, or a CSS Module
// read as `styles.x`): what each markup tells the rewrite is where its tags
// are, how a `class` attribute is read and written, and where an import
// goes. The rewrite itself (naming, the sheet) is the same for every one.

/** A stylesheet a restyled file imports, beside it. */
export type Sheet = { file: string; text: string }

/** A `class` attribute read: its fixed class names and the expressions
 * among them. */
type ClassValue = { fixed: string; holes: string[] }

/** A piece of a `class` written back: class names, or `{ expr }`. */
type Piece = string | { expr: string }

/** What one markup kind tells the shared rewrite. */
type MarkupReader = {
  /** Where each tag opens (its `<`) and its name, in reading order. */
  tags(code: string): { at: number; name: string }[]
  /** The index of the `>` that ends the tag opened at `from`, or -1 when
   * what follows is not a tag. */
  tagEnd(code: string, from: number): number
  /** `name="…"` or `name={…}` among a tag's attributes; `braces` when its
   * value is not one plain string. */
  attr(attrs: string, name: string): Attr | null
  /** A class attribute's classes and expressions, or null for a shape the
   * reader keeps as written. */
  readClass(a: Attr): ClassValue | null
  writeClass(pieces: Piece[]): string
  /** The file with `line` (an import) where its imports are. */
  addImport(code: string, line: string): string
}

function rewriteTag(reader: MarkupReader, tag: string, attrs: string, names: Names, target: Target): string {
  const classAttr = reader.attr(attrs, "class")
  const style = reader.attr(attrs, "style")
  const inline = style && !style.braces ? style : null
  if (!classAttr && !inline) return attrs
  const read = classAttr ? reader.readClass(classAttr) : { fixed: "", holes: [] }
  if (!read) return attrs

  const tokens = read.fixed.split(/\s+/).filter(Boolean)
  const compiled = compileUtilities(tokens)
  if (inline) {
    const base = compiled.chains.find((c) => !c.chain.length)
    base
      ? base.decl.push(...parseInline(inline.value))
      : compiled.chains.unshift({ chain: [], decl: parseInline(inline.value) })
  }
  const own = compiled.chains.length ? names.claim(baseName(tag, tokens), compiled) : null
  let changed = !!own
  const holes = read.holes.map((h) => {
    const bound = nameLiterals(h, names, target)
    if (bound.found) changed = true
    return { expr: bound.expr }
  })
  if (!changed) return attrs
  const mine: Piece[] = own ? [target === "modules" ? { expr: `${names.module}.${own}` } : own] : []
  const kept = compiled.rest.length ? [compiled.rest.join(" ")] : []
  const part = reader.writeClass([...mine, ...kept, ...holes])

  const removed = [classAttr, inline].filter((a): a is Attr => !!a)
  let out = attrs
  for (const a of [...removed].sort((a, b) => b.start - a.start))
    out = out.slice(0, a.start).replace(/\s+$/, "") + out.slice(a.end)
  const prefix = attrs.slice(0, Math.min(...removed.map((a) => a.start))).replace(/\s+$/, "")
  const remainder = out.slice(prefix.length)
  return `${prefix} ${part}${remainder.trim() ? remainder : ""}`
}

/** A file (or fragment) of `reader`'s markup written in `system`, and the
 * stylesheet it then imports: `<name>.css`, or `<name>.module.css` read as
 * `styles` (or the first of `styles2`, `styles3`… the file leaves free). */
function restyleWith(
  reader: MarkupReader,
  code: string,
  system: Styling,
  name: string,
): { code: string; sheet: Sheet | null } {
  if (system === "tailwind") return { code, sheet: null }
  const names = new Names(code)
  // Each tag's attributes rewritten where they stand. Names are claimed in
  // the order the file reads; the text is then rewritten from its end, so a
  // tag inside another's attribute (a JSX slot's prop) is done before the
  // tag around it is read.
  const tags = reader.tags(code)
  const rewriteAt = (text: string, { at, name: tag }: { at: number; name: string }): string => {
    const end = reader.tagEnd(text, at)
    if (end < 0) return text
    const selfClose = text[end - 1] === "/"
    const start = at + 1 + tag.length
    const attrs = text.slice(start, selfClose ? end - 1 : end)
    if (!/\b(class|style)=/.test(attrs)) return text
    const next = rewriteTag(reader, tag, attrs, names, system)
    return next === attrs ? text : `${text.slice(0, start)}${next}${selfClose ? " /" : ""}${text.slice(end)}`
  }
  for (const t of tags) rewriteAt(code, t)
  if (!names.all.length) return { code, sheet: null }
  let out = code
  for (const t of [...tags].reverse()) out = rewriteAt(out, t)
  const file = system === "modules" ? `${name}.module.css` : `${name}.css`
  const line = system === "modules" ? `import ${names.module} from "./${file}"` : `import "./${file}"`
  return { code: reader.addImport(out, line), sheet: { file, text: cssText(names.all) } }
}

/* ------------------------------ scanning code ----------------------------- */

/** End (exclusive) of the string or template literal opened at `from`. */
function literalEnd(code: string, from: number): number {
  const quote = code[from]
  for (let i = from + 1; i < code.length; i++) {
    if (code[i] === "\\") i++
    else if (quote === "`" && code[i] === "$" && code[i + 1] === "{") i = braceEnd(code, i + 1) - 1
    else if (code[i] === quote) return i + 1
  }
  return code.length
}

/** End (exclusive) of the `{…}` opened at `from`. */
function braceEnd(code: string, from: number): number {
  let depth = 0
  for (let i = from; i < code.length; i++) {
    const c = code[i]
    if (c === "'" || c === '"' || c === "`") i = literalEnd(code, i) - 1
    else if (c === "{") depth++
    else if (c === "}" && --depth === 0) return i + 1
  }
  return code.length
}

/** `name=…` among a tag's attributes, its value's end found by `valueEnd`. */
function findAttr(attrs: string, name: string, valueEnd: (s: string, at: number) => number): Attr | null {
  for (let i = 0; i < attrs.length; i++) {
    const c = attrs[i]
    if (c === '"' || c === "'") i = valueEnd(attrs, i) - 1
    else if (c === "{") i = braceEnd(attrs, i) - 1
    else if (attrs.startsWith(`${name}=`, i) && (i === 0 || /\s/.test(attrs[i - 1]))) {
      const at = i + name.length + 1
      const braces = attrs[at] === "{"
      const end = braces ? braceEnd(attrs, at) : valueEnd(attrs, at)
      const value = attrs.slice(at + 1, end - 1)
      return { start: i, end, value, braces: braces || value.includes("{"), expr: braces }
    }
  }
  return null
}

/** `line` after the imports at the head of `code` (or before code that has
 * none): a module's apart from its code by a blank line, a script's
 * (`indent`ed) joining its imports. */
function afterImports(code: string, line: string, indent = ""): string {
  const imports = new RegExp(`^(?:${indent}import\\b[\\s\\S]*?["'][^"'\\n]+["'];?[ \\t]*\\n)+`).exec(code)
  const head = `${imports?.[0] ?? ""}${indent}${line}\n`
  const rest = code.slice(imports?.[0].length ?? 0)
  if (!indent) return `${head}\n${rest.replace(/^\n+/, "")}`
  return imports && rest.trim() ? `${head}\n${rest.replace(/^\n+/, "")}` : `${head}${rest}`
}

/* ------------------------------ JSX --------------------------------------- */

// A JSX file is markup in a module: its classes are `class="…"`,
// `class={expression}` or one template literal of fixed classes and an
// expression.

const JSX: MarkupReader = {
  tags: (code) => [...code.matchAll(/<([A-Za-z][\w.]*)(?=[\s/>])/g)].map((m) => ({ at: m.index!, name: m[1] })),
  tagEnd(code, from) {
    for (let i = from + 1; i < code.length; i++) {
      const c = code[i]
      if (c === '"' || c === "'") i = literalEnd(code, i) - 1
      else if (c === "{") i = braceEnd(code, i) - 1
      else if (c === "/" && code[i + 1] === "*") i = code.indexOf("*/", i) < 0 ? code.length : code.indexOf("*/", i) + 1
      else if (c === ">") return i
      else if (c === "<" || c === ";") return -1
    }
    return -1
  },
  // a JSX string holds no expression: only braces make one
  attr: (attrs, name) => {
    const a = findAttr(attrs, name, literalEnd)
    return a && { ...a, braces: a.expr }
  },
  readClass(a) {
    if (!a.expr) return { fixed: a.value, holes: [] }
    const value = a.value.trim()
    if (!value.startsWith("`")) return { fixed: "", holes: [value] }
    // `fixed ${expression}`: the one shape of a template literal read here
    const hole = value.indexOf("${")
    if (hole < 0 || braceEnd(value, hole + 1) !== value.length - 1) return null
    return { fixed: value.slice(1, hole), holes: [value.slice(hole + 2, -2)] }
  },
  writeClass(pieces) {
    if (pieces.every((p) => typeof p === "string")) return `class="${pieces.join(" ")}"`
    if (pieces.length === 1) return `class={${(pieces[0] as { expr: string }).expr}}`
    return `class={\`${pieces.map((p) => (typeof p === "string" ? p : `\${${p.expr}}`)).join(" ")}\`}`
  },
  addImport: (code, line) => afterImports(code, line),
}

/** A JSX file (or fragment) written in `system`, and the stylesheet it
 * then imports. */
const restyleJsx = (code: string, system: Styling, name = "styles"): { code: string; sheet: Sheet | null } =>
  restyleWith(JSX, code, system, name)

/* ------------------------------ Svelte ------------------------------------ */

// A Svelte file is markup with scripts in it: its classes are `class="…"`
// (whose text may hold `{expression}`s) or `class={expression}` (a string,
// or Svelte's arrays and objects of classes). Its scripts, styles, comments
// and expression tags are skipped; the import goes in its instance script.

/** End (exclusive) of a Svelte attribute's quoted value opened at `from`:
 * an expression inside it may hold the quote. */
function svelteValueEnd(code: string, from: number): number {
  const quote = code[from]
  for (let i = from + 1; i < code.length; i++) {
    if (code[i] === "{") i = braceEnd(code, i) - 1
    else if (code[i] === quote) return i + 1
  }
  return code.length
}

/** The `<script>` that is not the module's, its content's start and end. */
const INSTANCE = /<script(?![^>]*\bmodule\b)[^>]*>([\s\S]*?)<\/script>/

const SVELTE: MarkupReader = {
  tags(code) {
    const out: { at: number; name: string }[] = []
    for (let i = 0; i < code.length; i++) {
      const c = code[i]
      if (c === "{") i = braceEnd(code, i) - 1
      else if (c !== "<") continue
      else if (code.startsWith("<!--", i)) i = code.indexOf("-->", i) < 0 ? code.length : code.indexOf("-->", i) + 2
      else {
        const m = /^<([A-Za-z][\w.:-]*)(?=[\s/>])/.exec(code.slice(i, i + 80))
        if (!m) continue
        const end = SVELTE.tagEnd(code, i)
        if (end < 0) continue
        if (m[1] === "script" || m[1] === "style") {
          const close = code.indexOf(`</${m[1]}>`, end)
          i = close < 0 ? code.length : close + m[1].length + 2
        } else {
          out.push({ at: i, name: m[1] })
          i = end
        }
      }
    }
    return out
  },
  tagEnd(code, from) {
    for (let i = from + 1; i < code.length; i++) {
      const c = code[i]
      if (c === '"' || c === "'") i = svelteValueEnd(code, i) - 1
      else if (c === "{") i = braceEnd(code, i) - 1
      else if (c === ">") return i
      else if (c === "<") return -1
    }
    return -1
  },
  attr: (attrs, name) => findAttr(attrs, name, svelteValueEnd),
  readClass(a) {
    const value = a.value.trim()
    // a template literal reads as the quoted value it stands for: its text
    // the classes, each `${…}` a hole
    const template = a.expr && value.startsWith("`") && literalEnd(value, 0) === value.length
    if (a.expr && !template) return { fixed: "", holes: [a.value] }
    const text = template ? value.slice(1, -1) : a.value
    const open = template ? "${" : "{"
    const holes: string[] = []
    let fixed = ""
    for (let i = 0; i < text.length; i++) {
      if (!text.startsWith(open, i)) {
        fixed += text[i]
        continue
      }
      const end = braceEnd(text, i + open.length - 1)
      holes.push(text.slice(i + open.length, end - 1).trim())
      fixed += " "
      i = end - 1
    }
    return { fixed, holes }
  },
  writeClass(pieces) {
    if (pieces.length === 1 && typeof pieces[0] !== "string") return `class={${pieces[0].expr}}`
    return `class="${pieces.map((p) => (typeof p === "string" ? p : `{${p.expr}}`)).join(" ")}"`
  },
  addImport(code, line) {
    const script = INSTANCE.exec(code)
    if (!script) return `<script>\n  ${line}\n</script>\n\n${code.replace(/^\n+/, "")}`
    const from = script.index + script[0].indexOf(">") + 1
    const lead = /^\n*/.exec(script[1])![0]
    const body = script[1].slice(lead.length)
    const indent = /^[ \t]*/.exec(body)![0] || "  "
    return `${code.slice(0, from)}${lead}${afterImports(body, line, indent)}${code.slice(from + script[1].length)}`
  },
}

/** A Svelte file (or fragment) written in `system`, and the stylesheet it
 * then imports, in its instance script. */
export const restyleSvelte = (code: string, system: Styling, name = "styles"): { code: string; sheet: Sheet | null } =>
  restyleWith(SVELTE, code, system, name)

/** The markups the rewriter reads. */
type Markup = "svelte" | "jsx"

/** A file (or fragment) in `system` as one text: its stylesheet, when it
 * has one, follows the code under the sheet's file name. */
export function restyle(code: string, system: Styling, markup: Markup = "svelte"): string {
  const out = (markup === "svelte" ? restyleSvelte : restyleJsx)(code, system)
  return out.sheet ? `${out.code.replace(/\s+$/, "")}\n\n/* ${out.sheet.file} */\n${out.sheet.text}` : out.code
}
