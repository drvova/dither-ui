// The landing's sets (`src/pages/landing/crt.css`): which sections wear the
// TV's screen, and the limits that keep it readable.
import { readFileSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it } from "rstack/test"
import { contrast, formatColor, over, parseColor, type RGBA } from "@/shared/lib/inspect/color"

const LANDING = join(import.meta.dirname, "../src/pages/landing")
const read = (file: string) => readFileSync(join(LANDING, file), "utf8")
const CSS = read("crt.css")
const CHAPTERS = read("chapters.css")

const colour = (value: string): RGBA => {
  const c = parseColor(value)
  if (!c) throw new Error(`not a colour: ${value}`)
  return c
}
/** A landing token's literal value (`--name: value;` in `chapters.css`). */
const token = (name: string): string => {
  const value = CHAPTERS.match(new RegExp(`--${name}:\\s*([^;]+);`))?.[1].trim()
  if (!value) throw new Error(`no --${name}`)
  return value
}
/** `color-mix(in oklab, a p%, b)`, mixed in Oklab as the browser does. */
const oklabMix = (a: RGBA, share: number, b: RGBA): RGBA => {
  const lab = (c: RGBA) => {
    const [L, C, H] = formatColor(c, "oklch")
      .match(/[\d.]+/g)!
      .map(Number)
    const h = (H * Math.PI) / 180
    return [L / 100, C * Math.cos(h), C * Math.sin(h)]
  }
  const [x, y] = [lab(a), lab(b)]
  const m = x.map((v, i) => v * share + y[i] * (1 - share))
  return colour(`oklab(${m[0]} ${m[1]} ${m[2]})`)
}

describe("the landing's CRT sets", () => {
  it("lays the glass under what the screen holds, so it never dims the ink", () => {
    // An isolated screen paints a z-index -1 layer over its own ground and
    // under its text and art: the scan lines and the corners darken only
    // the ground, which can only raise light ink's contrast.
    const screen = CSS.match(/\.crt-glass \{([^}]*)\}/)?.[1] ?? ""
    const glass = CSS.match(/\.crt-glass::after \{([^}]*)\}/)?.[1] ?? ""
    expect(screen).toMatch(/isolation: isolate;/)
    expect(glass).toMatch(/z-index: -1;/)
    expect(glass).toMatch(/pointer-events: none;/)
  })

  it("holds both inks at AA on every ground the glass can paint", () => {
    // Every black the glass lays (the scan line, the vignette's corner, the
    // inner shadow), read off the stylesheet, stacked at its darkest over
    // each ground a screen stands on: the obsidian and the raised surface.
    const glass = CSS.match(/\.crt-glass::after \{([^}]*)\}/)?.[1] ?? ""
    const blacks = [...glass.matchAll(/rgb\(0 0 0 \/ ([\d.]+)\)/g)].map((m) => Number(m[1]))
    expect(blacks.length).toBeGreaterThanOrEqual(3)
    const page = colour(token("background"))
    const ink = colour(token("foreground"))
    const share = Number(token("surface").match(/var\(--foreground\) (\d+)%/)?.[1]) / 100
    const surface = oklabMix(ink, share, page)
    const grounds = [page, surface].flatMap((g) => [
      g,
      blacks.reduce((under, a) => over({ r: 0, g: 0, b: 0, a }, under), g),
    ])
    for (const text of [ink, colour(token("muted-foreground"))])
      for (const g of grounds) expect(contrast(text, g)).toBeGreaterThanOrEqual(4.5)
  })

  it("keeps the scan lines faint", () => {
    const alpha = Number(CSS.match(/repeating-linear-gradient\([^)]*rgb\(0 0 0 \/ ([\d.]+)\)/)?.[1])
    expect(alpha).toBeGreaterThan(0)
    expect(alpha).toBeLessThanOrEqual(0.18)
  })

  it("never moves: no animation on the glass", () => {
    expect(CSS).not.toMatch(/animation|@keyframes|transition/)
  })

  it("drops the halo and the glass for more contrast, less transparency and forced colours", () => {
    const query = CSS.match(/@media ([^{]+)\{/)?.[1] ?? ""
    for (const want of ["prefers-contrast: more", "prefers-reduced-transparency: reduce", "forced-colors: active"])
      expect(query).toContain(want)
  })

  it("puts the sections the user picked on the set, and only those", () => {
    const page = read("LandingPage.svelte")
    expect(page).toContain('import "./crt.css"')
    const sets: [string, RegExp][] = [
      ["Examples.svelte", /class="examples-scope examples crt"/],
      ["WorksWith.svelte", /class="works-with-scope sec crt"/],
      ["LandingFoot.svelte", /<footer class="foot crt crt-glass"/],
      ["LandingPage.svelte", /id="ask"\s+aria-labelledby="ask-h"\s+class="sec crt"/],
      ["LandingPage.svelte", /id="inside" aria-labelledby="inside-h" class="sec crt"/],
      ["LandingPage.svelte", /class="close crt"/],
    ]
    for (const [file, re] of sets) expect(read(file)).toMatch(re)
    // The hero stays the printed console; the build and the plates stay print.
    expect(read("Showcase.svelte")).not.toMatch(/\bcrt\b/)
    expect(page).toMatch(/id="build" aria-labelledby="build-h" class="sec"\s/)
  })

  it("brackets a label for the eye only: assistive technology reads the words", () => {
    expect(CSS).toMatch(/\.crt-label::before \{\s*content: "\[ " \/ "";/)
    expect(CSS).toMatch(/\.crt-label::after \{\s*content: " \]" \/ "";/)
  })
})
