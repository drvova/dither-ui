// The landing's sets (`src/pages/landing/crt.css`): which sections wear the
// TV's screen, and the limits that keep it readable.
import { readFileSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it } from "rstack/test"

const LANDING = join(import.meta.dirname, "../src/pages/landing")
const read = (file: string) => readFileSync(join(LANDING, file), "utf8")
const CSS = read("crt.css")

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
