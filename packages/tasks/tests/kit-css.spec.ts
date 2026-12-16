import { readFileSync } from "node:fs"
import { describe, expect, it } from "rstack/test"
import { buildKitCss } from "../src/kit-css.mjs"

// Compiles the kit's stylesheet with Tailwind's own compiler — integration-scale budget.
describe("the kit's standalone stylesheet", () => {
  const kit = (path: string) => readFileSync(new URL(`../../dither-kit/src/${path}`, import.meta.url), "utf8")

  it("scans the Svelte layer beside the Tailwind layer's own modules", () => {
    const entry = kit("tailwind/kit.css")
    expect(entry).toContain('@source "./";')
    expect(entry).toContain('@source "../svelte/";')
  })

  it(
    "carries the tokens, the scoped base and the kit's utilities, and nothing global",
    { timeout: 60000 },
    async () => {
      const css = await buildKitCss({ minify: false })
      expect(css).toContain("--background:")
      expect(css).toContain("--swatch-blue:")
      expect(css).toMatch(/\.dark\s*\{/)
      expect(css).toContain(":where(.dither-kit")
      expect(css).toContain(".text-muted-foreground")
      expect(css).toContain(".border-border")
      expect(css).toContain(".rounded-md")
      expect(css).toMatch(/@layer dither-kit\.utilities/)
      // Every element rule is scoped: no bare html / body / button selectors.
      expect(css).not.toMatch(/(^|\}|\n)\s*(html|body|button|input)\s*[{,]/)
      expect(css.length).toBeLessThan(600_000)
      // A class only the Svelte layer's own files spell (its `class:` keys).
      const collapsible = kit("svelte/primitives/DitherCollapsible.svelte")
      const classes = [...collapsible.matchAll(/class:([a-z][a-z0-9-]*(?:-[a-z0-9]+)+)/g)].map((m) => m[1])
      expect(classes.length).toBeGreaterThan(0)
      expect(classes.some((c) => css.includes(`.${c}`))).toBe(true)
    },
  )
})
