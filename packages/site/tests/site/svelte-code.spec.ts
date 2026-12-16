// What the site writes for a reader is a Svelte file (the docs' snippets,
// the Studio's export, `code.get`); here, the same file in each styling
// system (`restyleSvelte`): the file whole, with the stylesheet it imports,
// and a fragment the same way, each one Svelte's own compiler reads. That
// every snippet the docs carry compiles in each system is
// `docs-snippets.spec.ts`'s, every frame the Studio exports `codegen.spec.ts`'s.
import { beforeAll, describe, expect, it } from "vitest"
import { restyle, restyleSvelte, STYLINGS } from "@/shared/lib/restyle"
import { type Compile, compiler } from "@/widgets/source/model/compile"

const FILE = `<script lang="ts">
  import { DitherButton } from "@dither-kit"

  let on = $state(true)
</script>

<div class="flex items-center gap-2 {on ? 'bg-card' : 'opacity-0'}">
  <span class="text-[13px]" style="color: red">Bloom</span>
  <DitherButton class="w-full dither-kit" onclick={() => (on = !on)}>Go</DitherButton>
  <b class={on ? "underline" : ""}>x</b>
</div>
`

const SHEET = `.row {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}
.bgCard {
  background-color: var(--card);
}
.opacity0 {
  opacity: 0%;
}
.text {
  font-size: 13px;
  color: red;
}
.button {
  width: 100%;
}
.underline {
  text-decoration-line: underline;
}`

let compile: Compile
beforeAll(async () => {
  compile = await compiler()
}, 60_000)

describe("restyle, for Svelte", () => {
  it("leaves Tailwind as written", () => {
    expect(restyle(FILE, "tailwind")).toBe(FILE)
    expect(restyleSvelte(FILE, "tailwind")).toEqual({ code: FILE, sheet: null })
  })

  it("writes plain CSS as a stylesheet the file imports", () => {
    const out = restyleSvelte(FILE, "css", "BloomExample")
    expect(out.code).toBe(`<script lang="ts">
  import { DitherButton } from "@dither-kit"
  import "./BloomExample.css"

  let on = $state(true)
</script>

<div class="row {on ? 'bgCard' : 'opacity0'}">
  <span class="text">Bloom</span>
  <DitherButton class="button dither-kit" onclick={() => (on = !on)}>Go</DitherButton>
  <b class={on ? 'underline' : ""}>x</b>
</div>
`)
    expect(out.sheet).toEqual({ file: "BloomExample.css", text: SHEET })
  })

  it("writes CSS Modules as a module read as styles.x", () => {
    const out = restyleSvelte(FILE, "modules", "BloomExample")
    expect(out.code).toBe(`<script lang="ts">
  import { DitherButton } from "@dither-kit"
  import styles from "./BloomExample.module.css"

  let on = $state(true)
</script>

<div class="{styles.row} {on ? styles.bgCard : styles.opacity0}">
  <span class={styles.text}>Bloom</span>
  <DitherButton class="{styles.button} dither-kit" onclick={() => (on = !on)}>Go</DitherButton>
  <b class={on ? styles.underline : ""}>x</b>
</div>
`)
    expect(out.sheet).toEqual({ file: "BloomExample.module.css", text: SHEET })
  })

  it("writes a file Svelte's compiler reads, in every styling system", () => {
    for (const system of STYLINGS)
      expect(
        () => compile("BloomExample.svelte", restyleSvelte(FILE, system, "BloomExample").code),
        system,
      ).not.toThrow()
  })

  it("shows a file and its stylesheet as one text, and a fragment the same way", () => {
    const whole = restyleSvelte(FILE, "css")
    expect(restyle(FILE, "css")).toBe(`${whole.code}
/* styles.css */
${SHEET}`)
    expect(restyle(`<div class="flex gap-2"><span class="text-[13px]">a</span></div>`, "css")).toBe(`<script>
  import "./styles.css"
</script>

<div class="row"><span class="text">a</span></div>

/* styles.css */
.row {
  display: flex;
  gap: 0.5rem;
}
.text {
  font-size: 13px;
}`)
  })

  it("rewrites a tag inside another's snippet, and keeps a class the map does not know", () => {
    const nested = `<DitherSidebar class="w-64">
  {#snippet header()}<div class="flex gap-2">x</div>{/snippet}
  <p class="cta">y</p>
</DitherSidebar>`
    expect(restyle(nested, "modules")).toBe(`<script>
  import styles from "./styles.module.css"
</script>

<DitherSidebar class={styles.sidebar}>
  {#snippet header()}<div class={styles.row}>x</div>{/snippet}
  <p class="cta">y</p>
</DitherSidebar>

/* styles.module.css */
.sidebar {
  width: 16rem;
}
.row {
  display: flex;
  gap: 0.5rem;
}`)
    // nothing the map knows: the code comes back as it was
    expect(restyle(`<p class="cta">y</p>`, "css")).toBe(`<p class="cta">y</p>`)
  })
})
