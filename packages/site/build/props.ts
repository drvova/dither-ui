// What each of the kit's components takes, read off its own props type by
// the TypeScript compiler: one prop a row, in the order the type declares
// them. A component of the kit's Svelte index (`export { default as
// DitherKnob } from "./controls/Knob.svelte"`) declares its props in its
// instance script, `let { min = 0, ... }: KnobProps = $props()`: that
// script is TypeScript, read as a module beside the component so its
// imports resolve, the annotation its props type, each destructured
// default its default as written. Only what the kit declares is a prop (a
// `<button>`'s every attribute is the platform's).
import { readFileSync } from "node:fs"
import { createRequire } from "node:module"
import { dirname, join, resolve } from "node:path"
import ts from "typescript"
import type { Plugin, ViteDevServer } from "vite"
import type { KitProps, PropRow } from "../src/pages/docs/props-table.ts"

/** The kit's source folder (whose declarations are the kit's) and its
 * Svelte index. */
const KIT_SRC = `${join(dirname(createRequire(import.meta.url).resolve("@dither-ui/kit/package.json")), "src")}/`
const KIT_INDEX = join(KIT_SRC, "svelte/index.ts")

/** What the kit is compiled with, as far as a props type reads it. */
const OPTIONS: ts.CompilerOptions = {
  target: ts.ScriptTarget.ES2022,
  module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  allowImportingTsExtensions: true,
  strict: true,
  noEmit: true,
  skipLibCheck: true,
  types: [],
}

const flat = (text: string) => text.replace(/\s+/g, " ").trim()

/** A tag's words on one line, an `@` in them escaped as TSDoc does. */
function tag(decl: ts.Node, name: string): string | undefined {
  const found = ts.getJSDocTags(decl).find((t) => t.tagName.text === name)
  if (!found) return undefined
  const words = typeof found.comment === "string" ? found.comment : (ts.getTextOfJSDocComment(found.comment) ?? "")
  return flat(words).replace(/\\@/g, "@")
}

/** A prop the kit declares, at the first of its declarations the kit makes. */
export type KitProp = {
  name: string
  decl: ts.Declaration
  symbol: ts.Symbol
  /** What its component's `$props()` destructures each prop to by default, as written. */
  merged: ReadonlyMap<string, string>
  checker: ts.TypeChecker
}

/** A prop's default as written: what its component merges under it (its
 * destructured default; a background's, its spec's), the code a new one
 * runs, else its `@default` tag, else "". */
export const kitDefault = ({ name, decl, merged }: Pick<KitProp, "name" | "decl" | "merged">): string =>
  merged.get(name) ?? tag(decl, "default") ?? ""

/** The instance script of a component (the `<script>` without `module`). */
const instanceScript = (svelte: string): string =>
  /<script(?![^>]*\bmodule\b)[^>]*>([\s\S]*?)<\/script>/.exec(svelte)?.[1] ?? ""

/** The defaults of a background's spec (`background<P>()({ defaults })`,
 * the kit's `backgrounds/spec.ts`), which its component hands
 * `Background.svelte` as `spec={NAME}`: each as written. */
function specDefaults(source: ts.SourceFile, name: string, checker: ts.TypeChecker): Map<string, string> {
  const out = new Map<string, string>()
  const local = source.statements
    .filter(ts.isImportDeclaration)
    .flatMap((s) => {
      const bound = s.importClause?.namedBindings
      return bound && ts.isNamedImports(bound) ? [...bound.elements] : []
    })
    .find((e) => e.name.text === name)
  const symbol = local && checker.getSymbolAtLocation(local.name)
  const target = symbol && symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol
  const decl = target?.valueDeclaration
  const call = decl && ts.isVariableDeclaration(decl) ? decl.initializer : undefined
  const arg = call && ts.isCallExpression(call) ? call.arguments[0] : undefined
  const defaults =
    arg && ts.isObjectLiteralExpression(arg)
      ? arg.properties.find(
          (p): p is ts.PropertyAssignment =>
            ts.isPropertyAssignment(p) && ts.isIdentifier(p.name) && p.name.text === "defaults",
        )?.initializer
      : undefined
  if (defaults && ts.isObjectLiteralExpression(defaults))
    for (const p of defaults.properties) {
      if (!ts.isPropertyAssignment(p) || !(ts.isIdentifier(p.name) || ts.isStringLiteral(p.name))) continue
      let value = p.initializer
      while (ts.isAsExpression(value) || ts.isSatisfiesExpression(value)) value = value.expression
      out.set(p.name.text, flat(value.getText()))
    }
  return out
}

/** What a binding merges under its props as written: the object literal
 * its script hands `resolved(props, { ... })` (`Background.svelte`, every
 * background's), its spread entries left to the spec. */
function resolvedDefaults(script: string): Map<string, string> {
  const out = new Map<string, string>()
  const visit = (n: ts.Node): void => {
    if (out.size) return
    const arg =
      ts.isCallExpression(n) && ts.isIdentifier(n.expression) && n.expression.text === "resolved"
        ? n.arguments[1]
        : undefined
    if (arg && ts.isObjectLiteralExpression(arg)) {
      for (const p of arg.properties) {
        if (!ts.isPropertyAssignment(p) || !(ts.isIdentifier(p.name) || ts.isStringLiteral(p.name))) continue
        let value = p.initializer
        while (ts.isAsExpression(value) || ts.isSatisfiesExpression(value)) value = value.expression
        out.set(p.name.text, flat(value.getText()))
      }
      return
    }
    ts.forEachChild(n, visit)
  }
  visit(ts.createSourceFile("binding.ts", script, ts.ScriptTarget.Latest, true))
  return out
}

/** The components the Svelte index exports, each by the file it is. */
function components(): { name: string; file: string }[] {
  const index = ts.createSourceFile(KIT_INDEX, readFileSync(KIT_INDEX, "utf8"), ts.ScriptTarget.Latest, true)
  return index.statements.flatMap((s) => {
    if (!ts.isExportDeclaration(s) || !s.moduleSpecifier || !ts.isStringLiteral(s.moduleSpecifier)) return []
    const spec = s.moduleSpecifier.text
    if (!spec.endsWith(".svelte") || !s.exportClause || !ts.isNamedExports(s.exportClause)) return []
    const file = resolve(dirname(KIT_INDEX), spec)
    return s.exportClause.elements
      .filter((e) => e.propertyName?.text === "default" && /^[A-Z]/.test(e.name.text))
      .map((e) => ({ name: e.name.text, file }))
  })
}

/** The `$props()` declaration of a component's script. */
function propsDeclaration(source: ts.SourceFile): ts.VariableDeclaration | undefined {
  let found: ts.VariableDeclaration | undefined
  const visit = (n: ts.Node): void => {
    if (found) return
    if (
      ts.isVariableDeclaration(n) &&
      n.initializer &&
      ts.isCallExpression(n.initializer) &&
      ts.isIdentifier(n.initializer.expression) &&
      n.initializer.expression.text === "$props"
    )
      found = n
    else ts.forEachChild(n, visit)
  }
  visit(source)
  return found
}

/** Every component the kit's Svelte index exports, each prop it declares
 * read by `readProp`, in the order its type declares them. `edits` reads a
 * kit file (a component or a module its types are in) as the text given,
 * not as it stands: what a spec changes to see the rows follow. */
export function eachKitProp<R>(
  readProp: (prop: KitProp) => R,
  edits: ReadonlyMap<string, string> = new Map(),
): Map<string, R[]> {
  const list = components()
  /** Each component's script, as a module beside it. */
  const texts = new Map(list.map((c) => [c.file, edits.get(c.file) ?? readFileSync(c.file, "utf8")]))
  const scripts = new Map(list.map((c) => [`${c.file}.props.ts`, instanceScript(texts.get(c.file)!)]))
  const host = ts.createCompilerHost(OPTIONS, true)
  const read = host.getSourceFile
  const exists = host.fileExists
  host.fileExists = (file) => scripts.has(file) || exists(file)
  host.getSourceFile = (file, lang, ...rest) => {
    const text = scripts.get(file) ?? edits.get(file)
    return text !== undefined ? ts.createSourceFile(file, text, lang, true) : read(file, lang, ...rest)
  }
  const program = ts.createProgram([...scripts.keys()], OPTIONS, host)
  const checker = program.getTypeChecker()
  const out = new Map<string, R[]>()
  for (const { name, file } of list) {
    const source = program.getSourceFile(`${file}.props.ts`)!
    const decl = propsDeclaration(source)
    if (!decl?.type) continue
    // a background hands its spec to the binding every background shares
    const [, binding, spec] = /<(\w+)\b[^>]*\bspec=\{(\w+)\}/.exec(texts.get(file)!) ?? []
    const bindingFile =
      binding && new RegExp(`import ${binding} from "(\\.[^"]+\\.svelte)"`).exec(texts.get(file)!)?.[1]
    const merged = new Map<string, string>(
      spec
        ? [
            ...(bindingFile
              ? resolvedDefaults(instanceScript(readFileSync(resolve(dirname(file), bindingFile), "utf8")))
              : []),
            ...specDefaults(source, spec, checker),
          ]
        : [],
    )
    if (ts.isObjectBindingPattern(decl.name))
      for (const e of decl.name.elements) {
        const key = e.propertyName ?? e.name
        if (!e.initializer || !(ts.isIdentifier(key) || ts.isStringLiteral(key))) continue
        let value: ts.Expression = e.initializer
        while (ts.isAsExpression(value) || ts.isSatisfiesExpression(value)) value = value.expression
        merged.set(key.text, flat(value.getText()))
      }
    const param = checker.getTypeFromTypeNode(decl.type)
    const rows = new Map<string, R>()
    // a union of shapes takes what any of them does, in the order they say it
    for (const shape of param.isUnion() ? param.types : [param])
      for (const prop of checker.getPropertiesOfType(checker.getApparentType(shape))) {
        const at = prop.declarations?.find((d) => d.getSourceFile().fileName.startsWith(KIT_SRC))
        if (at && !rows.has(prop.name))
          rows.set(prop.name, readProp({ name: prop.name, decl: at, symbol: prop, merged, checker }))
      }
    out.set(name, [...rows.values()])
  }
  return out
}

/* ---------------- the docs' API tables: one row a prop ---------------- */

/** A declared type as written, a kit alias of a union of literals
 * (`DitherRenderMode`) spelled out as its members. */
function written(node: ts.TypeNode, checker: ts.TypeChecker): string {
  if (ts.isTypeReferenceNode(node) && !node.typeArguments) {
    const symbol = checker.getSymbolAtLocation(node.typeName)
    const target = symbol && symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol
    const alias = target?.declarations?.find(ts.isTypeAliasDeclaration)
    if (
      alias &&
      alias.getSourceFile().fileName.startsWith(KIT_SRC) &&
      ts.isUnionTypeNode(alias.type) &&
      alias.type.types.every(ts.isLiteralTypeNode)
    )
      return alias.type.types.map((t) => t.getText()).join(" | ")
  }
  return flat(node.getText()).replace(/^\| /, "")
}

/** A prop's row: its `@docs` tag (the type as a reader reads it), else its
 * declared type; its default as `kitDefault` reads it. */
function row({ name, decl, symbol, merged, checker }: KitProp): PropRow {
  const declared =
    (ts.isPropertySignature(decl) || ts.isPropertyDeclaration(decl)) && decl.type
      ? written(decl.type, checker)
      : checker.typeToString(checker.getNonNullableType(checker.getTypeOfSymbolAtLocation(symbol, decl)))
  return { prop: name, type: tag(decl, "docs") ?? declared, default: kitDefault({ name, decl, merged }) }
}

/** Every component the kit's Svelte index exports, with its props' rows
 * (`kitTable`, `src/pages/docs/props-table.ts`); `edits` as `eachKitProp`
 * takes them. */
export function kitPropRows(edits?: ReadonlyMap<string, string>): Map<string, KitProps> {
  return new Map([...eachKitProp(row, edits)].map(([of, rows]) => [of, { of, rows }]))
}

const ID = "virtual:dither-props/"

/** `virtual:dither-props/<Component>` for Vite: that component's rows as
 * a literal, so each table loads with its pack. A name the kit does not
 * export fails the build. Read once a process, again when a kit file
 * changes under the dev server. */
export function kitProps(): Plugin {
  let rows: Map<string, KitProps> | undefined
  let server: ViteDevServer | undefined
  return {
    name: "dither-props",
    enforce: "pre",
    configureServer(dev) {
      server = dev
      dev.watcher.on("change", (file) => {
        if (!file.startsWith(KIT_SRC)) return
        rows = undefined
        for (const mod of dev.moduleGraph.idToModuleMap.values())
          if (mod.id?.startsWith(`\0${ID}`)) dev.moduleGraph.invalidateModule(mod)
      })
    },
    resolveId: (id) => (id.startsWith(ID) ? `\0${id}` : null),
    load(id) {
      if (!id.startsWith(`\0${ID}`)) return null
      const name = id.slice(ID.length + 1)
      rows ??= kitPropRows()
      const found = rows.get(name)
      if (!found) {
        const message = `${ID}${name}: the kit exports no component ${name}`
        server?.config.logger.error(message)
        throw new Error(message)
      }
      return `export default ${JSON.stringify(found)}`
    },
  }
}
