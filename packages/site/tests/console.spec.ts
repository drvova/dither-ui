// The hero's console (`pages/landing/console.ts`): one table drives its
// keys, their hints and the guide's words; the screen key steps every
// printer's screen the kit has and comes round; the command line offers
// the sections a typed name fits, best first, and opens the one it names.
import { describe, expect, it } from "rstack/test"
import { SCREEN_KINDS } from "@dither-ui/kit/engine/pixel.ts"
import { SECTIONS } from "../src/pages/docs/groups"
import { nextScreen, OFFERED, offered, SCREEN_KEY, sectionFor, VIEWS } from "../src/pages/landing/console"

describe("the hero console", () => {
  it("gives each view its own key, never the screen's, and names it in sentence case", () => {
    const keys = VIEWS.map((v) => v.key)
    expect(new Set([...keys, SCREEN_KEY]).size).toBe(keys.length + 1)
    for (const v of VIEWS) {
      expect(v.key).toMatch(/^[a-z]$/)
      expect(v.label[0]).toBe(v.label[0].toUpperCase())
      expect(v.label.slice(1)).toBe(v.label.slice(1).toLowerCase())
    }
  })

  it("says what is on screen in the site's voice: no em dash, middle dot or capital run", () => {
    for (const { guide } of VIEWS) {
      expect(guide).not.toMatch(/[\u2014\u00b7]|[A-Z]{2,}/)
      expect(guide.endsWith(".")).toBe(true)
    }
  })

  it("steps every screen the kit has in its order and comes round", () => {
    let s = SCREEN_KINDS[0]
    const seen = [s]
    for (let i = 1; i < SCREEN_KINDS.length; i++) seen.push((s = nextScreen(s)))
    expect(seen).toEqual(SCREEN_KINDS)
    expect(nextScreen(s)).toBe(SCREEN_KINDS[0])
  })

  it("offers the sections a name fits, those it starts first, at most a handful", () => {
    expect(offered("", SECTIONS)).toEqual([])
    expect(offered("   ", SECTIONS)).toEqual([])
    const gau = offered("gau", SECTIONS)
    expect(gau[0].label).toBe("Gauge")
    const all = offered("a", SECTIONS)
    expect(all).toHaveLength(OFFERED)
    const start = all.findIndex((s) => !s.label.toLowerCase().startsWith("a"))
    if (start >= 0) expect(all.slice(start).every((s) => !s.label.toLowerCase().startsWith("a"))).toBe(true)
  })

  it("opens the section named exactly, case aside, else the best offered, else none", () => {
    const box = SECTIONS.find((s) => s.label === "Box")!
    expect(sectionFor("box", SECTIONS)).toBe(box)
    expect(sectionFor("  GAUGE ", SECTIONS)!.label).toBe("Gauge")
    expect(sectionFor("zzzz-nothing", SECTIONS)).toBeUndefined()
    expect(sectionFor("", SECTIONS)).toBeUndefined()
  })
})
