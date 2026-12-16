// The docs' examples as one catalogue: each example
// (`src/pages/docs/<pack>/examples/<id>.svelte`) read by Svelte's parser and
// the TypeScript compiler. Its `<script module>` is its meta's alone (the
// helper's import, its component's import and `export const meta =
// defineExample({ … })`, `@/shared/lib/example`), read as data and resolved
// against the kit's props types (`eachKitProp`, `props.ts`: a setting's kind
// from its prop's type, a select's options from its union of literals, its
// value from the meta's `demo`, else what the example hands the prop, else
// the kit's default; a `story` setting, which no prop takes, as the meta
// says it) into the Studio row it makes. Served as `virtual-dither-catalog`
// (the entries, which the Studio's registry reads) and
// `virtual-dither-catalog/sources` (each example's text, which the code
// export reads), so neither loads with a page that does not ask. The text
// a reader copies is the example without its `<script module>`
// (`stripMeta`): this plugin serves every example's `?raw` so.
import { readdirSync, readFileSync } from "node:fs"
import { dirname, join } from "node:path"
import type { RsbuildPlugin, Rspack } from "rstack/app"
import { parse as parseSvelte } from "svelte/compiler"
import ts from "typescript"
import type { Plugin, ViteDevServer } from "vite"
import type { CatalogEntry, PropSpec } from "../src/shared/lib/example.ts"
import { eachKitProp, kitDefault, type KitProp } from "./props.ts"

const DOCS = join(import.meta.dirname, "../src/pages/docs")
/** An example's path: what a reader copies. */
const EXAMPLE = /\/pages\/docs\/([\w-]+)\/examples\/([\w-]+)\.svelte$/
/** The module the meta's helper comes from. */
const META_MODULE = "@/shared/lib/example"

const ID = "virtual-dither-catalog"
const SOURCES_ID = `${ID}/sources`

/** Every example, by the folders the docs keep them in. */
function exampleFiles(docs: string): string[] {
  return readdirSync(docs, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .flatMap((d) => {
      const dir = join(docs, d.name, "examples")
      try {
        return readdirSync(dir)
          .filter((f) => f.endsWith(".svelte"))
          .map((f) => join(dir, f))
      } catch {
        return []
      }
    })
    .filter((f) => EXAMPLE.test(f))
    .sort()
}

type Root = ReturnType<typeof parseSvelte>
/** An AST node of Svelte's, as far as this reads one. */
type Node = { type: string; start: number; end: number; [k: string]: any }

const svelteOf = (file: string, text: string): Root => {
  try {
    return parseSvelte(text, { modern: true, filename: file })
  } catch (e) {
    throw new Error(`${file}: ${e instanceof Error ? e.message : String(e)}`, { cause: e })
  }
}

/** A script's code as TypeScript. */
const scriptOf = (file: string, text: string, script: Node | null | undefined) =>
  ts.createSourceFile(
    file,
    script ? text.slice(script.content.start, script.content.end) : "",
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TS,
  )

const isMeta = (s: ts.Statement): s is ts.VariableStatement =>
  ts.isVariableStatement(s) &&
  !!s.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword) &&
  s.declarationList.declarations.some((d) => ts.isIdentifier(d.name) && d.name.text === "meta")

/** The names a script imports from the reader's kit, and that import. */
function kitImport(source: ts.SourceFile): { names: string[]; node: ts.ImportDeclaration | undefined } {
  const node = source.statements.find(
    (s): s is ts.ImportDeclaration =>
      ts.isImportDeclaration(s) && ts.isStringLiteral(s.moduleSpecifier) && s.moduleSpecifier.text === "@dither-kit",
  )
  const bound = node?.importClause?.namedBindings
  return { names: bound && ts.isNamedImports(bound) ? bound.elements.map((e) => e.getText(source)) : [], node }
}

/** The example as a reader copies it: without its `<script module>` (the
 * meta's alone) and the blank lines after it, the rest byte for byte as
 * written, save that the kit names the module script imported (its
 * component: Svelte refuses one name imported in both scripts) join the
 * instance script's import of the kit, which is written when it has none,
 * so the copy still imports all it uses. */
export function stripMeta(text: string, file = "example.svelte"): string {
  const root = svelteOf(file, text)
  const block = root.module as Node | null
  if (!block) return text
  const strip = (t: string) => t.slice(0, block.start) + t.slice(block.end).replace(/^[ \t]*(\r?\n)+/, "")
  const moved = kitImport(scriptOf(file, text, block)).names
  if (!moved.length) return strip(text)
  const instance = root.instance as Node | null
  if (!instance) {
    const line = `<script lang="ts">\n  import { ${moved.join(", ")} } from "@dither-kit"\n</script>\n\n`
    return strip(text.slice(0, block.end) + "\n" + line + text.slice(block.end).replace(/^\s+/, ""))
  }
  const start = instance.content.start as number
  const source = scriptOf(file, text, instance)
  const { names, node } = kitImport(source)
  const fresh = moved.filter((n) => !names.includes(n))
  let merged: string
  if (node) {
    const bound = node.importClause!.namedBindings as ts.NamedImports
    const at = start + bound.getStart(source)
    merged = text.slice(0, at) + `{ ${[...fresh, ...names].join(", ")} }` + text.slice(start + bound.getEnd())
  } else {
    const indent = /\n([ \t]*)\S/.exec(text.slice(start))?.[1] ?? "  "
    const at = text.indexOf("\n", start) + 1
    merged = text.slice(0, at) + `${indent}import { ${fresh.join(", ")} } from "@dither-kit"\n` + text.slice(at)
  }
  return strip(merged)
}

/** A literal as its value, or `undefined` for anything that is not one
 * (an identifier, a call). */
function literal(node: ts.Expression): unknown {
  while (ts.isParenthesizedExpression(node) || ts.isAsExpression(node) || ts.isSatisfiesExpression(node))
    node = node.expression
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return node.text
  if (ts.isNumericLiteral(node)) return Number(node.text)
  if (
    ts.isPrefixUnaryExpression(node) &&
    node.operator === ts.SyntaxKind.MinusToken &&
    ts.isNumericLiteral(node.operand)
  )
    return -Number(node.operand.text)
  if (node.kind === ts.SyntaxKind.TrueKeyword) return true
  if (node.kind === ts.SyntaxKind.FalseKeyword) return false
  if (node.kind === ts.SyntaxKind.NullKeyword) return null
  if (ts.isArrayLiteralExpression(node)) {
    const items = node.elements.map(literal)
    return items.includes(undefined) ? undefined : items
  }
  if (ts.isObjectLiteralExpression(node)) {
    const out: Record<string, unknown> = {}
    for (const p of node.properties) {
      if (!ts.isPropertyAssignment(p) || !(ts.isIdentifier(p.name) || ts.isStringLiteral(p.name))) return undefined
      const v = literal(p.initializer)
      if (v === undefined) return undefined
      out[p.name.text] = v
    }
    return out
  }
  return undefined
}

const flatText = (n: ts.Node) => n.getText().replace(/\s+/g, " ").slice(0, 60)

/** A setting as the meta writes it. */
type Control = {
  kind?: PropSpec["kind"]
  min?: number
  max?: number
  step?: number
  options?: string[]
  demo?: unknown
}

type Meta = {
  component: string
  title: string
  studio?: {
    group: NonNullable<CatalogEntry["studio"]>["group"]
    frame: { w: number; h: number }
    controls: Record<string, Control>
    story?: Record<string, Control>
    slot?: string
    model?: { demo?: unknown; prop?: string; event?: string }
    field?: true
  }
  states?: Record<string, unknown>[]
}

/** The `meta` an example exports, as data: its component by name, every
 * other value a literal (the build reads it, nothing runs it). */
function readMeta(file: string, source: ts.SourceFile): Meta | null {
  const statement = source.statements.find(isMeta)
  if (!statement) return null
  // the module script is the meta's alone: its helper, its component and it
  const extra = source.statements.find(
    (s) =>
      s !== statement &&
      !(
        ts.isImportDeclaration(s) &&
        ts.isStringLiteral(s.moduleSpecifier) &&
        (s.moduleSpecifier.text === META_MODULE || s.moduleSpecifier.text === "@dither-kit")
      ),
  )
  if (extra) throw new Error(`${file}: <script module> holds more than the meta (${flatText(extra)})`)
  const init = statement.declarationList.declarations[0].initializer
  const fail = (why: string): never => {
    throw new Error(`${file}: meta ${why}`)
  }
  if (
    !init ||
    !ts.isCallExpression(init) ||
    !ts.isIdentifier(init.expression) ||
    init.expression.text !== "defineExample"
  )
    return fail("is not defineExample({ … })")
  const arg = init.arguments[0]
  if (!arg || !ts.isObjectLiteralExpression(arg)) return fail("is not an object")
  const component = arg.properties.find(
    (p): p is ts.PropertyAssignment =>
      ts.isPropertyAssignment(p) && ts.isIdentifier(p.name) && p.name.text === "component",
  )
  // a generic component is named with its type argument (`DitherCardStack<string>`)
  const named =
    component && ts.isExpressionWithTypeArguments(component.initializer)
      ? component.initializer.expression
      : component?.initializer
  if (!named || !ts.isIdentifier(named)) return fail("names no component")
  const rest = ts.factory.updateObjectLiteralExpression(
    arg,
    arg.properties.filter((p) => p !== component),
  )
  const data = literal(rest)
  if (data === undefined) return fail("holds a value that is not a literal")
  return { ...(data as Omit<Meta, "component">), component: named.text }
}

/** What the example hands its component: the props it gives as literals,
 * the values it binds to its state, its children's text, and whether the
 * example is the component alone, every prop a literal or a binding. */
type Handed = {
  attrs: Map<string, unknown>
  /** A prop bound to a `$state`, with the state's first value. */
  bound: Map<string, unknown>
  /** The listeners that set a `$state`. */
  setters: Set<string>
  children: string | undefined
  alone: boolean
}

/** An expression of the markup as TypeScript. */
const expression = (text: string, node: Node): ts.Expression => {
  const source = ts.createSourceFile("e.ts", `(${text.slice(node.start, node.end)})`, ts.ScriptTarget.Latest, true)
  return ((source.statements[0] as ts.ExpressionStatement).expression as ts.ParenthesizedExpression).expression
}

/** `(v) => (x = v)`: a listener that only sets the state `x`. */
function setsState(e: ts.Expression, signals: ReadonlyMap<string, unknown>): boolean {
  if (!ts.isArrowFunction(e) || e.parameters.length !== 1 || !ts.isIdentifier(e.parameters[0].name)) return false
  const param = e.parameters[0].name.text
  let body: ts.Node = e.body
  if (ts.isBlock(body)) {
    if (body.statements.length !== 1 || !ts.isExpressionStatement(body.statements[0])) return false
    body = body.statements[0].expression
  }
  while (ts.isParenthesizedExpression(body)) body = body.expression
  return (
    ts.isBinaryExpression(body) &&
    body.operatorToken.kind === ts.SyntaxKind.EqualsToken &&
    ts.isIdentifier(body.left) &&
    signals.has(body.left.text) &&
    ts.isIdentifier(body.right) &&
    body.right.text === param
  )
}

function readHanded(file: string, text: string, root: Root, component: string): Handed | null {
  const signals = new Map<string, unknown>()
  let others = false
  for (const s of scriptOf(file, text, root.instance as Node | null).statements) {
    if (ts.isImportDeclaration(s)) continue
    const decl = ts.isVariableStatement(s) ? s.declarationList.declarations : []
    const init = decl.length === 1 ? decl[0].initializer : undefined
    if (
      init &&
      ts.isIdentifier(decl[0].name) &&
      ts.isCallExpression(init) &&
      ts.isIdentifier(init.expression) &&
      init.expression.text === "$state"
    )
      signals.set(decl[0].name.text, init.arguments[0] ? literal(init.arguments[0]) : undefined)
    else others = true
  }
  const top = (root.fragment.nodes as Node[]).filter((n) => !(n.type === "Text" && !n.data.trim()))
  let found: Node | undefined
  const visit = (n: Node): void => {
    if (found || !n || typeof n !== "object") return
    if (n.type === "Component" && n.name === component) found = n
    else
      for (const v of Object.values(n))
        if (Array.isArray(v)) v.forEach((c) => c && typeof c.type === "string" && visit(c))
        else if (v && typeof v === "object" && typeof (v as Node).type === "string") visit(v as Node)
  }
  top.forEach(visit)
  if (!found) return null
  const out: Handed = {
    attrs: new Map(),
    bound: new Map(),
    setters: new Set(),
    children: undefined,
    alone: !others && top.length === 1 && top[0] === found,
  }
  for (const a of found.attributes as Node[]) {
    if (a.type === "BindDirective" && a.expression.type === "Identifier" && signals.has(a.expression.name)) {
      out.bound.set(a.name, signals.get(a.expression.name))
      continue
    }
    if (a.type !== "Attribute") {
      out.alone = false
      continue
    }
    const value = a.value as true | Node | Node[]
    if (value === true) out.attrs.set(a.name, true)
    else if (Array.isArray(value) && value.every((v) => v.type === "Text"))
      out.attrs.set(a.name, value.map((v) => v.data).join(""))
    else if (!Array.isArray(value) && value.type === "ExpressionTag") {
      const e = expression(text, value.expression)
      const v = literal(e)
      if (v !== undefined) out.attrs.set(a.name, v)
      else if (ts.isIdentifier(e) && signals.has(e.text)) out.bound.set(a.name, signals.get(e.text))
      else if (setsState(e, signals)) out.setters.add(a.name)
      else out.alone = false
    } else out.alone = false
  }
  const kids = (found.fragment.nodes as Node[]).filter((k) => !(k.type === "Text" && !k.data.trim()))
  if (kids.every((k) => k.type === "Text"))
    out.children = kids
      .map((k) => k.data)
      .join(" ")
      .replace(/\s+/g, " ")
      .trim()
  else out.alone = false
  return out
}

/** The words of a union of string literals in the order its type is
 * written (the prop's own, or the alias it names), which the checker's
 * own order need not keep. */
function declaredWords(decl: ts.Declaration, checker: ts.TypeChecker): string[] | undefined {
  let node = (ts.isPropertySignature(decl) || ts.isPropertyDeclaration(decl)) && decl.type ? decl.type : undefined
  if (node && ts.isTypeReferenceNode(node) && !node.typeArguments) {
    const symbol = checker.getSymbolAtLocation(node.typeName)
    const target = symbol && symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol
    node = target?.declarations?.find(ts.isTypeAliasDeclaration)?.type
  }
  if (!node || !ts.isUnionTypeNode(node)) return undefined
  const words = node.types.map((t) =>
    ts.isLiteralTypeNode(t) && ts.isStringLiteral(t.literal) ? t.literal.text : null,
  )
  return words.every((w): w is string => w !== null) ? words : undefined
}

/** A setting's kind and options, read off its prop's type: `PixelColor`
 * a colour, a union of string literals a select of them, a string (or a
 * union of words with a pattern among them, an input's `autocomplete`) text,
 * a list of strings a list. */
function kindOf({ decl, symbol, checker }: KitProp): { kind: PropSpec["kind"]; options?: string[] } | null {
  if (
    (ts.isPropertySignature(decl) || ts.isPropertyDeclaration(decl)) &&
    decl.type &&
    /\bPixelColor\b/.test(decl.type.getText())
  )
    return { kind: "color" }
  const type = checker.getNonNullableType(checker.getTypeOfSymbolAtLocation(symbol, decl))
  const parts = type.isUnion() ? type.types : [type]
  if (parts.every((t) => t.flags & ts.TypeFlags.BooleanLiteral) || type.flags & ts.TypeFlags.Boolean)
    return { kind: "boolean" }
  if (parts.length === 1 && type.flags & ts.TypeFlags.Number) return { kind: "number" }
  if (parts.length === 1 && type.flags & ts.TypeFlags.String) return { kind: "text" }
  if (parts.every((t) => t.isStringLiteral())) {
    const options = parts.map((t) => (t as ts.StringLiteralType).value)
    const declared = declaredWords(decl, checker)
    return { kind: "select", options: declared?.length === options.length ? declared : options }
  }
  // words of a pattern (a template literal) or any words: text
  if (parts.every((t) => t.flags & ts.TypeFlags.StringLike)) return { kind: "text" }
  const item =
    parts.length === 1 && checker.isArrayType(type) ? checker.getIndexTypeOfType(type, ts.IndexKind.Number) : undefined
  if (item && item.flags & ts.TypeFlags.String) return { kind: "list" }
  return null
}

/** A default as written (`"blue"`, `4`, `30_000`, `false`), as its value. */
export function written(text: string): unknown {
  const number = text.replace(/(\d)_(?=\d)/g, "$1")
  if (/^-?\d/.test(number)) return Number.isFinite(Number(number)) ? Number(number) : undefined
  try {
    return JSON.parse(text.replace(/^'(.*)'$/, '"$1"'))
  } catch {
    return undefined
  }
}

type PropInfo = { kind: ReturnType<typeof kindOf>; def: unknown }

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)

/** The entry an example makes, its Studio row resolved. */
function entryOf(
  id: string,
  file: string,
  meta: Meta,
  handed: Handed | null,
  kit: Map<string, Map<string, PropInfo>>,
): CatalogEntry {
  const props = kit.get(meta.component)
  const fail = (why: string): never => {
    throw new Error(`${file}: ${why}`)
  }
  if (!props) fail(`the kit exports no component ${meta.component}`)
  const studio = meta.studio
  if (!studio) return { id, component: meta.component, title: meta.title, studio: null, states: meta.states ?? [] }
  const attrs = handed?.attrs ?? new Map<string, unknown>()
  let faithful = !!handed?.alone
  const spec = (key: string, kind: PropSpec["kind"], c: Control, def: unknown, options?: string[]): PropSpec => {
    if (kind === "number") return { key, kind, def: def as number, min: c.min, max: c.max, step: c.step }
    if (kind === "select") return { key, kind, def: def as string, options: c.options ?? options ?? [] }
    return { key, kind, def } as PropSpec
  }
  // a setting no prop takes is read by the row's code: a new frame is not the example
  const story = Object.entries(studio.story ?? {}).map(([key, c]): PropSpec => {
    if (props!.has(key)) fail(`studio.story.${key} is a prop of ${meta.component}: give it in controls`)
    if (!c.kind || !("demo" in c)) fail(`studio.story.${key}: give its kind and its demo`)
    faithful = false
    return spec(key, c.kind!, c, c.demo)
  })
  const specs = Object.entries(studio.controls).map(([key, c]): PropSpec => {
    const info = props!.get(key) ?? fail(`studio.controls.${key} is not a prop of ${meta.component}`)
    // a control that lists its options is a select of them, whatever words its prop takes
    const kind =
      c.kind ??
      (c.options && info.kind?.kind === "text" ? "select" : info.kind?.kind) ??
      fail(`studio.controls.${key}: its type says no kind; give one`)
    const handedValue = attrs.get(key)
    const def = "demo" in c ? c.demo : handedValue !== undefined ? handedValue : info.def
    if (def === undefined) fail(`studio.controls.${key}: no value on a new frame; give a demo`)
    if (!same(def, handedValue !== undefined ? handedValue : info.def)) faithful = false
    return spec(key, kind, c, def, info.kind?.options)
  })
  const modelProp = studio.model?.prop ?? "modelValue"
  const modelDef = studio.model && "demo" in studio.model ? studio.model.demo : handed?.bound.get(modelProp)
  if (!same(modelDef, handed?.bound.get(modelProp))) faithful = false
  const model =
    modelDef === undefined
      ? undefined
      : {
          def: modelDef,
          ...(studio.model?.prop ? { prop: studio.model.prop } : {}),
          ...(studio.model?.event ? { event: studio.model.event } : {}),
        }
  const slotText = studio.slot ?? (handed?.children || undefined)
  if (slotText !== (handed?.children || undefined)) faithful = false
  // a prop the example hands that no setting carries is one a new frame lacks
  const carried = new Set([...Object.keys(studio.controls), modelProp])
  if ([...attrs.keys(), ...(handed?.bound.keys() ?? [])].some((k) => !carried.has(k))) faithful = false
  return {
    id,
    component: meta.component,
    title: meta.title,
    studio: {
      group: studio.group,
      frame: studio.frame,
      props: specs,
      ...(story.length ? { story } : {}),
      ...(slotText !== undefined ? { slotText } : {}),
      ...(model ? { model } : {}),
      ...(studio.field ? { field: true as const } : {}),
      faithful,
    },
    states: meta.states ?? [],
  }
}

/** Every example with a `meta`, and every example's text as a reader
 * copies it (the docs' own, or a tree of examples laid out as theirs). */
export function readCatalog(docs = DOCS): { entries: CatalogEntry[]; sources: Record<string, string> } {
  const kit = new Map(
    [...eachKitProp((p) => [p.name, { kind: kindOf(p), def: written(kitDefault(p)) }] as const)].map(
      ([name, rows]) => [name, new Map(rows)] as const,
    ),
  )
  const entries: CatalogEntry[] = []
  const sources: Record<string, string> = {}
  for (const file of exampleFiles(docs)) {
    const [, pack, name] = EXAMPLE.exec(file)!
    const id = `${pack}/${name}`
    const text = readFileSync(file, "utf8")
    sources[id] = stripMeta(text, file)
    const root = svelteOf(file, text)
    const meta = readMeta(file, scriptOf(file, text, root.module as Node | null))
    if (meta) entries.push(entryOf(id, file, meta, readHanded(file, text, root, meta.component), kit))
  }
  return { entries, sources }
}

const modules = (c: ReturnType<typeof readCatalog>) => ({
  [ID]: `export const CATALOG = ${JSON.stringify(c.entries)}`,
  [SOURCES_ID]: `export default ${JSON.stringify(c.sources)}`,
})

/** The catalogue for Vite (the build, dev, the component specs), and every
 * example's `?raw` as a reader copies it. Read once a process, again when
 * an example or a kit file changes under the dev server. */
export function exampleCatalog(docs = DOCS): Plugin {
  let read: Record<string, string> | undefined
  let server: ViteDevServer | undefined
  const kitDir = dirname(import.meta.resolve("@dither-ui/kit/package.json").replace(/^file:\/\//, ""))
  return {
    name: "dither-catalog",
    enforce: "pre",
    configureServer(dev) {
      server = dev
      dev.watcher.on("change", (file) => {
        if (!EXAMPLE.test(file) && !file.startsWith(kitDir)) return
        read = undefined
        for (const id of [ID, SOURCES_ID]) {
          const mod = dev.moduleGraph.getModuleById(`\0${id}`)
          if (mod) dev.moduleGraph.invalidateModule(mod)
        }
      })
    },
    resolveId: (id) => (id === ID || id === SOURCES_ID ? `\0${id}` : null),
    load(id) {
      if (id === `\0${ID}` || id === `\0${SOURCES_ID}`) {
        try {
          read ??= modules(readCatalog(docs))
        } catch (e) {
          server?.config.logger.error(String(e))
          throw e
        }
        return read[id.slice(1)]
      }
      const [file, query] = id.split("?")
      if (query !== "raw" || !EXAMPLE.test(file)) return null
      this.addWatchFile(file)
      return `export default ${JSON.stringify(stripMeta(readFileSync(file, "utf8"), file))}`
    },
  }
}

/** The catalogue for Rsbuild (the workspace's `rs test`): the same modules,
 * read once a run. */
export function exampleCatalogRsbuild(docs = DOCS): RsbuildPlugin {
  const dir = join(import.meta.dirname, ".catalog")
  const files = { [ID]: join(dir, "catalog.js"), [SOURCES_ID]: join(dir, "sources.js") }
  return {
    name: "dither-catalog",
    setup(api) {
      api.modifyRsbuildConfig((config, { mergeRsbuildConfig }) =>
        mergeRsbuildConfig(config, {
          resolve: { alias: { [`${ID}$`]: files[ID], [`${SOURCES_ID}$`]: files[SOURCES_ID] } },
        }),
      )
      api.modifyRspackConfig((_, { rspack, appendPlugins }) => {
        const read = modules(readCatalog(docs))
        appendPlugins([
          new rspack.experiments.VirtualModulesPlugin({ [files[ID]]: read[ID], [files[SOURCES_ID]]: read[SOURCES_ID] }),
        ] as Rspack.RspackPluginInstance[])
      })
    },
  }
}
