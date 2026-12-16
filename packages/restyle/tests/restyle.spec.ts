import { describe, expect, it } from "rstack/test"
import UTILITIES from "virtual-dither-utilities"
import { compileUtilities, restyle, restyleSvelte } from "../src/index"

const decls = (tokens: string[]) =>
  compileUtilities(tokens).chains.map((c) => [c.chain, Object.fromEntries(c.decl)] as const)

const SNIPPET = `<script lang="ts">
  import { DitherSwitch } from "@dither-kit"

  let bloom = $state(true)
</script>

<label class="flex items-center justify-between gap-4">
  <span class="text-[13px]">Bloom on hover</span>
  <DitherSwitch bind:modelValue={bloom} label="Bloom on hover" color="blue" />
</label>
`

describe("the utility map", () => {
  it("holds the snippet vocabulary as declarations, in Tailwind's order, with the registered initials", () => {
    expect(UTILITIES.rules.flex[0]).toEqual({ chain: [], decl: [["display", "flex"]] })
    expect(UTILITIES.rules["hover:text-foreground"][0].chain).toEqual(["&:hover", "@media (hover: hover)"])
    expect(UTILITIES.rules["sm:grid-cols-2"][0].chain).toEqual(["@media (width >= 40rem)"])
    expect(UTILITIES.order["p-4"]).toBeLessThan(UTILITIES.order["px-2"])
    expect(UTILITIES.order.flex).toBeLessThan(UTILITIES.order["hover:text-foreground"])
    expect(UTILITIES.props["--tw-border-style"]).toBe("solid")
  })
})

describe("compileUtilities", () => {
  it("merges declarations in cascade order whatever the class order", () => {
    const [[chain, d]] = decls(["px-2", "p-4"])
    expect(chain).toEqual([])
    expect(Object.keys(d)).toEqual(["padding", "padding-inline"])
    expect(d.padding).toBe("1rem")
    expect(d["padding-inline"]).toBe("0.5rem")
  })
  it("resolves Tailwind's internal variables and simplifies values", () => {
    const [[, d]] = decls(["border", "size-7", "-z-10", "shadow-none", "transition-colors"])
    expect(d["border-style"]).toBe("solid")
    expect(d["border-width"]).toBe("1px")
    expect(d.width).toBe("1.75rem")
    expect(d["z-index"]).toBe("-10")
    expect(d["box-shadow"]).toBe("none")
    expect(d["transition-timing-function"]).toBe("cubic-bezier(0.4, 0, 0.2, 1)")
    expect(JSON.stringify(d)).not.toContain("--tw-")
  })
  it("keeps variants as chains and unknown classes as classes", () => {
    const { chains, rest } = compileUtilities([
      "my-thing",
      "text-muted-foreground",
      "hover:text-foreground",
      "sm:grid-cols-2",
    ])
    expect(rest).toEqual(["my-thing"])
    expect(chains.map((c) => c.chain)).toEqual([[], ["&:hover", "@media (hover: hover)"], ["@media (width >= 40rem)"]])
    expect(chains[1].decl).toEqual([["color", "var(--foreground)"]])
  })
})

describe("restyle", () => {
  it("leaves Tailwind, and markup without utilities, alone", () => {
    expect(restyle(SNIPPET, "tailwind")).toBe(SNIPPET)
    const bare = `<DitherButton color="green">Ship</DitherButton>`
    for (const system of ["css", "modules"] as const) expect(restyle(bare, system)).toBe(bare)
  })

  it("writes vanilla CSS: named classes, the stylesheet imported in the instance script and shown under the file", () => {
    const { code, sheet } = restyleSvelte(SNIPPET, "css", "Example")
    expect(code).toContain(
      `<script lang="ts">\n  import { DitherSwitch } from "@dither-kit"\n  import "./Example.css"\n\n  let bloom = $state(true)\n</script>`,
    )
    expect(code).toContain(`<label class="label">`)
    expect(code).toContain(`<span class="text">Bloom on hover</span>`)
    expect(code).not.toContain("items-center")
    expect(sheet?.file).toBe("Example.css")
    expect(restyle(SNIPPET, "css")).toContain(`</label>

/* styles.css */
.label {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}
.text {
  font-size: 13px;
}`)
  })

  it("writes CSS Modules: styles read off the imported module", () => {
    const out = restyle(SNIPPET, "modules")
    expect(out).toContain(`  import { DitherSwitch } from "@dither-kit"\n  import styles from "./styles.module.css"\n`)
    expect(out).toContain(`<label class={styles.label}>`)
    expect(out).toContain(`<span class={styles.text}>`)
    expect(out).toContain("/* styles.module.css */\n.label {")
  })

  it("reads the module as a name the file leaves free, whatever its comments say", () => {
    const own = `<script lang="ts">\n  let styles = $state(["bold"])\n</script>\n\n<p class="flex">{styles.join()}</p>`
    const out = restyle(own, "modules")
    expect(out).toContain(`  import styles2 from "./styles.module.css"\n`)
    expect(out).toContain(`<p class={styles2.p}>{styles.join()}</p>`)
    const said = `<script lang="ts">\n  // each child styles itself\n</script>\n\n<!-- styles -->\n<p class="flex">x</p>`
    expect(restyle(said, "modules")).toContain(`import styles from "./styles.module.css"`)
  })

  it("nests variants: pseudo-classes and media in CSS", () => {
    const code = `<a class="text-muted-foreground hover:text-foreground" href="/docs">docs</a>`
    expect(restyle(code, "css")).toBe(`<script>
  import "./styles.css"
</script>

<a class="a" href="/docs">docs</a>

/* styles.css */
.a {
  color: var(--muted-foreground);
}
@media (hover: hover) {
  .a:hover {
    color: var(--foreground);
  }
}`)
  })

  it("folds a static style into the rule, names boxes by their role, keeps unknown classes, shares identical rules", () => {
    const code = `<div class="flex flex-col" style="gap: 16px; padding: 20px">
  <div class="flex items-center gap-2 my-thing">one</div>
  <div class="flex items-center gap-2">two</div>
  <DitherButton class="flex-1 cta">Ship</DitherButton>
  <i class="p-2" style="width: {w}px"></i>
</div>`
    const out = restyle(code, "css")
    expect(out).toContain(`<div class="stack">`)
    expect(out).toContain(`<div class="row my-thing">one</div>`)
    expect(out).toContain(`<div class="row">two</div>`)
    expect(out).toContain(`<DitherButton class="button cta">Ship</DitherButton>`)
    expect(out).not.toContain(`style="gap`)
    expect(out).toContain(".stack {\n  display: flex;\n  flex-direction: column;\n  gap: 16px;\n  padding: 20px;\n}")
    expect(out.match(/\.row \{/g)).toHaveLength(1)
    expect(out).toContain(".button {\n  flex: 1;\n}")
    // A style with an expression stays where it is.
    expect(out).toContain(`<i class="i" style="width: {w}px"></i>`)
    // An unknown class stays text beside the named style, in each system's spelling.
    expect(restyle(code, "modules")).toContain(`<div class="{styles.row} my-thing">one</div>`)
  })

  it("names the class strings of a quoted value's expressions and of a class expression", () => {
    const code = `<button class="h-6 {on ? 'text-foreground' : 'text-muted-foreground'}">x</button>`
    const css = restyle(code, "css")
    expect(css).toContain(`<button class="button {on ? 'textForeground' : 'textMutedForeground'}">x</button>`)
    expect(css).toContain(".textForeground {\n  color: var(--foreground);\n}")
    expect(restyle(code, "modules")).toContain(
      `<button class="{styles.button} {on ? styles.textForeground : styles.textMutedForeground}">x</button>`,
    )
    const list = restyle(`<p class={["p-4", active && "text-foreground"]}>x</p>`, "modules")
    expect(list).toContain(`<p class={[styles.p4, active && styles.textForeground]}>x</p>`)
  })

  it("reads a template literal's text as classes and each of its holes as an expression", () => {
    const code = '<span class={`h-2 rounded-sm ${wide ? "w-full" : "w-2/3"}`}>x</span>'
    const out = restyle(code, "modules")
    expect(out).toContain(`<span class="{styles.text} {wide ? styles.wFull : styles.w23}">x</span>`)
    expect(out).not.toContain("rounded-sm")
  })

  it("names only an expression's class strings: its condition is code, whatever it holds", () => {
    const css = (b: string) => restyle(`<div class={${b}}>x</div>`, "modules")
    expect(css(`m.from === "me" ? "justify-end" : "justify-start"`)).toContain(
      `<div class={m.from === "me" ? styles.justifyEnd : styles.justifyStart}>`,
    )
    expect(css(`selected.has(m.email) && "bg-card/50"`)).toContain(
      `<div class={selected.has(m.email) && styles.bgCard50}>`,
    )
    expect(css(`hovered || focused ? "border-foreground" : "border-border/60"`)).toContain(
      `<div class={hovered || focused ? styles.borderForeground : styles.borderBorder60}>`,
    )
    // A condition's string that is also a utility stays the value it is.
    const view = `view === "grid" ? "grid grid-cols-3" : "flex flex-col"`
    expect(restyle(`<div class={${view}}>x</div>`, "css")).toContain(`class={view === "grid" ? 'grid' : 'flex'}`)
    // A class the map does not know stays beside the style it names.
    expect(css(`on ? "p-4 cta" : "p-2"`)).toContain(`<div class={on ? styles.p4 + ' cta' : styles.p2}>x</div>`)
  })

  it("keeps an expression it cannot name, and a self-closing tag's slash", () => {
    const code = "<DitherBadge class={`flex-1 ${classFor(item)}`} />"
    expect(restyle(code, "css")).toContain(`<DitherBadge class="badge {classFor(item)}" />`)
  })

  it("reads no class inside a script, a style, a comment or an expression tag", () => {
    const code = `<script module lang="ts">
  const html = '<div class="p-4">'
</script>

<style>
  .x { color: red }
</style>

<!-- <div class="p-4"> -->
{#if a < b}<p class="text-[13px]">{"<span class='p-2'>"}</p>{/if}
`
    const out = restyle(code, "css")
    expect(out).toContain(`const html = '<div class="p-4">'`)
    expect(out).toContain(`<!-- <div class="p-4"> -->`)
    expect(out).toContain(`<p class="p">{"<span class='p-2'>"}</p>`)
    // a file with no instance script gets one for the import, the module script left alone
    expect(out).toMatch(/^<script>\n {2}import "\.\/styles\.css"\n<\/script>\n\n<script module/)
  })

  it("gives a fragment the lines it needs: a script for the import, the styles, the sheet under it", () => {
    const code = `<div class="relative h-64">
  <DitherGradient from="blue" />
</div>`
    expect(restyle(code, "modules")).toBe(`<script>
  import styles from "./styles.module.css"
</script>

<div class={styles.frame}>
  <DitherGradient from="blue" />
</div>

/* styles.module.css */
.frame {
  position: relative;
  height: 16rem;
}`)
  })
})
