// CSS Modules for every docs snippet a reader takes away: written in Svelte,
// each comes out of `restyle(…, "modules")` with no Tailwind class left, its
// every class a name the module's stylesheet holds (plain CSS is the same
// rewrite with the names written out, `restyle.spec.ts`). The only classes
// allowed to stay are the snippets' own hooks, which their hand-written CSS
// styles (the kit stylesheet's scope and its dark theme, a class handed to a
// component, the container-query routes, the motion examples' hooks).
import { readFileSync, readdirSync, statSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it } from "rstack/test"
import { restyle } from "@dither-ui/restyle"

const OWN_CLASSES = new Set([
  ...["dither-kit", "dark", "cta", "cq-card", "cq-grid", "readout", "cell"],
  // the sequence, container and stage examples' hooks (their comments say what styles them)
  ...["seq-cell", "cq-panel", "cq-readout", "cq-bucket", "cq-scan"],
  ...["stage-demo", "stage-sky", "stage-hills", "far", "near", "stage-moon", "crater", "stage-dot"],
])

/** The classes a string of class names holds that are not the snippet's own. */
const foreign = (classes: string) => classes.split(/\s+/).filter((c) => c && !OWN_CLASSES.has(c))

/** What a CSS Modules rewrite of the snippet left behind: the classes still
 * written as text, and any class expression that names no class of the
 * module or holds a class of its own in a string. */
function leftovers(code: string): string[] {
  const out = restyle(code, "modules")
  // the name the file reads the module as (`styles`, or the next one free)
  const module = /\bimport (styles\d*) from "\.\/styles\.module\.css"/.exec(out)?.[1] ?? "styles"
  const left: string[] = []
  const hole = (expr: string) => {
    if (!new RegExp(`\\b${module}(\\.|\\[)`).test(expr)) return left.push(`class={${expr}}`)
    for (const s of expr.matchAll(/"([^"]*)"|'([^']*)'/g)) left.push(...foreign(s[1] ?? s[2]))
  }
  // the markup alone: its scripts and styles are the snippet's code, not its classes
  const markup = out.replace(
    /<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|\/\* styles\.module\.css \*\/[\s\S]*$/g,
    "",
  )
  for (const m of markup.matchAll(/\sclass="([^"{]*)"/g)) left.push(...foreign(m[1]))
  for (const m of markup.matchAll(/\sclass=\{((?:[^{}]|\{[^{}]*\})*)\}/g)) {
    const tpl = /^`([\s\S]*)`$/.exec(m[1])
    if (!tpl) hole(m[1])
    else {
      left.push(...foreign(tpl[1].replace(/\$\{(?:[^{}]|\{[^{}]*\})*\}/g, " ")))
      for (const h of tpl[1].matchAll(/\$\{((?:[^{}]|\{[^{}]*\})*)\}/g)) hole(h[1])
    }
  }
  return left
}

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n)
    return statSync(p).isDirectory() ? files(p) : /\.(ts|svelte)$/.test(n) ? [p] : []
  })
}

describe("CSS Modules coverage", () => {
  it("writes every docs snippet as CSS Modules", () => {
    const left: string[] = []
    let snippets = 0
    // The docs: the pages and their framework-free data.
    for (const f of files("packages/site/src/pages/docs")) {
      // an example component is a snippet whole, as the reader takes it
      if (/\/docs\/[\w-]+\/examples\/[\w-]+\.svelte$/.test(f)) {
        snippets++
        left.push(...leftovers(readFileSync(f, "utf8")).map((c) => `${f}: ${c}`))
        continue
      }
      for (const m of readFileSync(f, "utf8").matchAll(/`((?:[^`\\]|\\.)*)`/g)) {
        if (!/<[A-Za-z]/.test(m[1]) || !/class=/.test(m[1])) continue
        snippets++
        // a hole of the literal stands as a name; what it escapes is the snippet's own
        const code = m[1].replace(/(?<!\\)\$\{[^}]*\}/g, "x").replace(/\\([`$\\])/g, "$1")
        left.push(...leftovers(code).map((c) => `${f}: ${c}`))
      }
    }
    expect(snippets).toBeGreaterThan(100)
    expect(left).toEqual([])
  })
})
