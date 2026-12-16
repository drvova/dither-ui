// What a docs snippet is: the docs' examples are Svelte components, each a
// whole file, and a snippet of markup alone (no instance script) is
// completed into the file a reader takes. Here: a snippet's kind, and that
// completion. What a preview is as files is `./files`.

/** A line of Svelte markup: a tag, a block or a comment of the markup. */
const MARKUP_LINE = /^[ \t]*(<|\{[#@:/]|\{\/\*)/
const SCRIPT_LINE = /^(import|export|const|let|var|function|async function|type|interface)\b|^\/\//
/** The instance script (not the module's). */
const INSTANCE = /<script(?![^>]*\bmodule\b)[^>]*>/

/** The kind of a snippet: a Svelte component with its script (`file`),
 * markup alone (`fragment`, completed by `asSvelte`), or another
 * language. */
export type SnippetKind = "file" | "fragment" | "ts" | "css" | "sh"

export function snippetKind(code: string): SnippetKind {
  const t = code.trim()
  const first = t.split("\n").find((l) => l.trim()) ?? ""
  if (MARKUP_LINE.test(first)) return INSTANCE.test(t) ? "file" : "fragment"
  if (/^(#|\$ |npx |npm |pnpm |bun |yarn )/.test(first)) return "sh"
  if (/^(\/\*|[:.#@a-z-][^\n{;=()]*\{)/.test(first) && !SCRIPT_LINE.test(first)) return "css"
  return "ts"
}

/** A snippet as the whole `.svelte` file a reader takes: markup alone gets
 * the instance script that imports the kit components and functions it
 * uses; a file comes back as written (without the newline that ends it),
 * any other snippet as it is. */
export function asSvelte(code: string, kitExports: ReadonlySet<string>): string {
  const kind = snippetKind(code)
  if (kind === "file") return code.trimEnd()
  if (kind !== "fragment") return code
  const markup = code.replace(/^\n+|\s+$/g, "")
  const kit = new Set<string>()
  for (const m of markup.matchAll(/<([A-Z][A-Za-z0-9]*)/g)) if (kitExports.has(m[1])) kit.add(m[1])
  for (const m of markup.matchAll(/\b([A-Za-z_]\w*)\s*\(/g)) if (kitExports.has(m[1])) kit.add(m[1])
  if (!kit.size) return markup
  return `<script lang="ts">\n  import { ${[...kit].join(", ")} } from "@dither-kit"\n</script>\n\n${markup}`
}
