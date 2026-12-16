// @rstest-environment jsdom
import { readFileSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it } from "rstack/test"
import { applyTheme, THEME_TOKENS, themeCss, themeVars } from "../src/engine/theme"
import { CHANGE_TINT } from "../src/engine/wallet"

describe("theme from JavaScript", () => {
  it("maps known tokens to custom properties and drops the rest", () => {
    expect(themeVars({ accent: " #123 ", radius: "4px", bogus: "x", foreground: "" } as never)).toEqual({
      "--accent": "#123",
      "--radius": "4px",
    })
    expect(THEME_TOKENS).toContain("muted-foreground")
    expect(themeCss({ background: "#000", foreground: "#fff" }, ".dark")).toBe(
      ".dark {\n  --background: #000;\n  --foreground: #fff;\n}\n",
    )
    expect(themeCss({})).toBe("")
  })

  it("applies to an element and undoes exactly", () => {
    const el = document.createElement("div")
    el.style.setProperty("--accent", "red")
    const undo = applyTheme({ accent: "blue", radius: "2px" }, el)
    expect(el.style.getPropertyValue("--accent")).toBe("blue")
    expect(el.style.getPropertyValue("--radius")).toBe("2px")
    undo()
    expect(el.style.getPropertyValue("--accent")).toBe("red")
    expect(el.style.getPropertyValue("--radius")).toBe("")
    expect(typeof applyTheme({ accent: "x" }, null)).toBe("function")
  })
})

describe("the wallet card's change pill", () => {
  it("prints its change at 4.5:1 on the pill its own colour tints, in the light theme", () => {
    // a browser walk measured the green change at 4.35:1 over a 15% tint
    const css = readFileSync(join(import.meta.dirname, "../src/engine/theme.css"), "utf8")
    const light = css.slice(0, css.indexOf("\n.dark {"))
    const hex = (h: string) => h.match(/../g)!.map((v) => parseInt(v, 16))
    const swatch = (hue: string) =>
      /--swatch-[a-z]+: rgb\((\d+), (\d+), (\d+)\)/.exec(light.slice(light.indexOf(`--swatch-${hue}:`)))!
    const lum = (c: number[]) =>
      c
        .map((v) => v / 255)
        .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
        .reduce((n, v, i) => n + v * [0.2126, 0.7152, 0.0722][i], 0)
    const card = hex(/--card: #([0-9a-f]{6})/.exec(light)![1])
    for (const hue of ["green", "red"]) {
      const ink = swatch(hue).slice(1).map(Number)
      const ground = card.map((v, i) => v * (1 - CHANGE_TINT) + ink[i] * CHANGE_TINT)
      expect((lum(ground) + 0.05) / (lum(ink) + 0.05), hue).toBeGreaterThanOrEqual(4.5)
    }
  })
})
