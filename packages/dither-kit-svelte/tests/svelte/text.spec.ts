// The text family against its Solid twins: the same props and children
// render the same markup, a prop changed later changes both alike, and what
// moves (an observer seeing it, a timer, the pointer, a frame) moves both
// alike. The family's stylesheets and rules are the kit engine's, which
// both layers import.
import type { Component as SolidComponent } from "solid-js"
import type { Component } from "svelte"
import { createRawSnippet } from "svelte"
import { afterEach, describe, expect, it, vi } from "vitest"
import { world } from "@dither-ui/kit/testing/world.ts"
import { both, layers, markup, type Layer, type Mount, type Props } from "../support/parity"

const SOLID = import.meta.glob<{ default: SolidComponent<Props> }>("../../../dither-kit/src/solid/*.tsx")
const SVELTE = import.meta.glob<{ default: Component<Props> }>("../../src/text/*.svelte")

/** Both layers of the family's component `name`. */
async function pair(name: string): Promise<[Layer, Layer]> {
  const solid = (await SOLID[`../../../dither-kit/src/solid/${name}.tsx`]!()).default
  const svelte = (await SVELTE[`../../src/text/${name}.svelte`]!()).default
  return layers(solid, svelte)
}

/** Each layer's markup of `name` mounted on `m`, after `then` ran on it. */
async function render(
  name: string,
  m: Mount,
  then?: (mounted: Awaited<ReturnType<Layer["mount"]>>) => Promise<void>,
  keys?: string[],
): Promise<[string, string]> {
  return both(await pair(name), async (layer) => {
    const mounted = await layer.mount(m, keys)
    await then?.(mounted)
    return markup(mounted.container)
  })
}

/** Expects the two layers' markup equal, and something rendered. */
function same([want, got]: [string, string], has: string | RegExp) {
  expect(got).toBe(want)
  expect(got).toMatch(has)
}

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe("the static text", () => {
  const cases: [string, Mount, string | RegExp][] = [
    ["Highlight", { children: "marked" }, "<mark"],
    ["Highlight", { props: { class: "bg-ember/20" }, children: "marked" }, "bg-ember/20"],
    ["Caption", { children: "A caption" }, "text-[11px]"],
    ["Caption", { props: { tone: "faint", class: "mt-2" }, children: "A caption" }, "mt-2"],
    ["Code", { children: "npm i" }, "<code"],
    ["Code", { props: { class: "text-[11px]" }, children: "npm i" }, "text-[11px]"],
    ["Overline", { children: "Section" }, "uppercase"],
    ["Overline", { props: { class: "text-foreground" }, children: "Section" }, "text-foreground"],
    ["GlitchText", {}, 'data-text="GLITCH"'],
    ["GlitchText", { props: { text: "BROKEN", speed: 3, class: "text-xl" } }, "--dither-glitch-dur: 0.833"],
    ["SelectableText", { children: "KEY-123" }, "select-all"],
    ["SelectableText", { props: { as: "code", class: "font-mono" }, children: "KEY-123" }, "<code"],
    ["Truncate", { children: "A long line" }, "truncate"],
    ["Truncate", { props: { as: "div", title: "A long line" }, children: "A long line" }, 'title="A long line"'],
    ["Emoji", {}, 'role="img"'],
    ["Emoji", { props: { char: "🔥", label: "fire", class: "text-xl" } }, 'aria-label="fire"'],
    ["Label", { children: "Name" }, "<label"],
    ["Label", { props: { required: true, for: "name", id: "l" }, children: "Name" }, 'for="name"'],
    ["DateTimeText", {}, "—"],
    [
      "DateTimeText",
      { props: { date: "2024-03-01T10:30:00Z", options: { dateStyle: "long", timeZone: "UTC" } } },
      "2024",
    ],
    ["DateTimeText", { props: { date: 0, locale: "de-DE", options: { timeZone: "UTC" } } }, "1970"],
    ["CurrencyText", { props: { value: 1234.5 } }, "$1,234.50"],
    ["CurrencyText", { props: { value: -42, currency: "EUR", locale: "de-DE", decimals: 0 } }, "€"],
    ["PercentText", { props: { value: 0.42 } }, "42%"],
    ["PercentText", { props: { value: 0.4256, decimals: 1, locale: "fr-FR" } }, "42,6"],
    ["NumberText", { props: { value: 1234567.891 } }, "1,234,567.891"],
    ["NumberText", { props: { value: 1234.5, decimals: 2, grouping: false, locale: "de-DE" } }, "1234,50"],
    ["DurationText", {}, "0ms"],
    ["DurationText", { props: { ms: 125_000 } }, "2m 5s"],
    ["DurationText", { props: { ms: 90_061_000, class: "text-xs" } }, "1d 1h"],
    ["FileSizeText", {}, "0 B"],
    ["FileSizeText", { props: { bytes: -1_572_864, decimals: 2 } }, "-1.50 MB"],
    ["FileSizeText", { props: { bytes: 5e15, locale: "de-DE" } }, "PB"],
    ["ShinyText", { children: "Shiny" }, "dither-shiny-text"],
    ["ShinyText", { props: { speed: 2, disabled: true }, children: "Shiny" }, "paused"],
    ["GradientText", { children: "Flow" }, "linear-gradient"],
    ["GradientText", { props: { colors: [], speed: 0.5 }, children: "Flow" }, "animation-duration: 12s"],
    ["LineClamp", { children: "Para" }, "line-clamp-3"],
    ["LineClamp", { props: { lines: 1, as: "div", id: "c", "aria-label": "clamped" }, children: "Para" }, 'id="c"'],
    ["MiddleEllipsis", { props: { text: "0x1234567890abcdef" } }, "0x123456…abcdef"],
    ["MiddleEllipsis", { props: { text: "short", title: false } }, "short"],
    ["LogoLoop", {}, "PIXELS"],
    ["LogoLoop", { props: { items: ["A", "B"], speed: 5, gap: 10, class: "py-2" } }, "padding-right: 10px"],
    ["Text", { children: "Body" }, "<p"],
    [
      "Text",
      { props: { as: "span", tone: "faint", size: "lg", id: "t", title: "x" }, children: "Body" },
      "text-[15px]",
    ],
  ]
  it.each(cases)("%s renders as its Solid twin, %o", async (name, m, has) => {
    same(await render(name, m), has)
  })

  const changes: [string, Props, Props, string | RegExp][] = [
    ["GlitchText", { text: "A" }, { text: "B", speed: 4 }, 'data-text="B"'],
    ["Emoji", { label: "" }, { label: "spark", char: "⭐" }, "spark"],
    ["Label", { required: false }, { required: true }, "*"],
    ["CurrencyText", { value: 1 }, { value: 2, currency: "JPY" }, "¥"],
    ["DurationText", { ms: 1 }, { ms: 3_600_000 }, "1h"],
    ["FileSizeText", { bytes: 1 }, { bytes: 2048 }, "2.0 KB"],
    ["ShinyText", { disabled: false }, { disabled: true }, "paused"],
    ["GradientText", { colors: ["#000"] }, { colors: ["#111", "#222"] }, "rgb(34, 34, 34)"],
    ["LineClamp", { lines: 2 }, { lines: 5, as: "section" }, "<section"],
    ["MiddleEllipsis", { text: "abc" }, { text: "abcdefghijklmnopqrstuvwxyz", head: 2, tail: 2 }, "ab…yz"],
    ["LogoLoop", { items: ["A"] }, { items: ["X", "Y", "Z"] }, "Z"],
    ["Text", { tone: "default" }, { tone: "muted", size: "xs", as: "li" }, "<li"],
    ["SelectableText", { as: "span" }, { as: "kbd" }, "<kbd"],
    ["Truncate", { title: "a" }, { title: "b" }, 'title="b"'],
    ["DateTimeText", { date: 0, options: { timeZone: "UTC" } }, { date: 86_400_000 }, "1970"],
  ]
  it.each(changes)("%s follows a new prop as its Solid twin does", async (name, first, next, has) => {
    const keys = [...new Set([...Object.keys(first), ...Object.keys(next)])]
    same(await render(name, { props: first, children: "x" }, (m) => m.set(next), keys), has)
  })
})

describe("PluralText", () => {
  // Each layer's slots: a Solid function of the scope, a Svelte snippet of it.
  const solidSlot = (word: string) => (scope: { count: number }) => {
    const el = document.createElement("span")
    el.textContent = `${scope.count} ${word}`
    return el
  }
  const svelteSlot = (word: string) =>
    createRawSnippet((scope: () => { count: number }) => ({ render: () => `<span>${scope().count} ${word}</span>` }))
  const slots = (make: (word: string) => unknown, names: string[]) =>
    Object.fromEntries(names.map((n) => [n === "children" ? "children" : n, make(n === "children" ? "items" : n)]))

  it.each<[Props, string[]]>([
    [{ count: 1 }, ["one", "other"]],
    [{ count: 3 }, ["one", "other"]],
    [{ count: 3 }, ["one", "children"]],
    [{ count: 2, locale: "ar", class: "font-medium" }, ["zero", "one", "two", "few", "many", "other"]],
    [{ count: 0, locale: "ar" }, ["zero", "children"]],
  ])("picks the slot its Solid twin picks, %o", async (props, names) => {
    const [solid, svelte] = await pair("PluralText")
    const run = (layer: Layer, make: (word: string) => unknown) => async () => {
      try {
        const m = await layer.mount({ props: { ...props, ...slots(make, names) } }, ["count", "locale", "class"])
        const first = markup(m.container)
        await m.set({ count: 1 })
        return [first, markup(m.container)]
      } finally {
        layer.done()
      }
    }
    const want = await run(solid, solidSlot)()
    const got = await run(svelte, svelteSlot)()
    expect(got).toEqual(want)
    expect(got[0]).toMatch(/<span>\d+ \w+<\/span>/)
  })
})

describe("RelativeTime", () => {
  it.each<Props>([
    { date: 0, now: 30_000 },
    { date: 10 * 60_000, now: 0 },
    { date: "2024-01-01T00:00:00Z", now: Date.parse("2024-01-03T00:00:00Z"), locale: "fr-FR" },
    { date: 0, now: 400 * 86_400_000, class: "text-xs" },
    { date: 0, now: 50 * 86_400_000 },
  ])("words a frozen clock as its Solid twin, %o", async (props) => {
    same(await render("RelativeTime", { props }), "<time")
  })

  it("re-ticks on its interval as its Solid twin does", async () => {
    vi.useFakeTimers()
    const out = await both(await pair("RelativeTime"), async (layer) => {
      vi.setSystemTime(0)
      const m = await layer.mount({ props: { date: 0, updateInterval: 60_000 } }, ["date", "updateInterval", "now"])
      const seen = [markup(m.container)]
      vi.setSystemTime(120_000)
      await vi.advanceTimersByTimeAsync(60_000)
      seen.push(markup(m.container))
      await m.set({ now: 3_600_000 })
      seen.push(markup(m.container))
      return seen
    })
    expect(out[1]).toEqual(out[0])
    expect(out[1][1]).toContain("3 minutes ago")
  })

  it("stays still without auto, as its Solid twin", async () => {
    vi.useFakeTimers()
    const out = await both(await pair("RelativeTime"), async (layer) => {
      vi.setSystemTime(0)
      const m = await layer.mount({ props: { date: 0, auto: false, updateInterval: 1000 } })
      vi.setSystemTime(300_000)
      await vi.advanceTimersByTimeAsync(5000)
      return markup(m.container)
    })
    expect(out[1]).toBe(out[0])
    expect(out[1]).toContain("now")
  })
})

/** Markup with each layer's own unique id (Solid's and Svelte's differ in
 * shape) put as one, once it is checked to be the one id, used once. */
function unid(html: string, prefix: string): string {
  const ids = [...html.matchAll(new RegExp(`id="(${prefix}-[^"]+)"`, "g"))].map((m) => m[1]!)
  expect(ids).toHaveLength(1)
  const out = html.replaceAll(ids[0]!, `${prefix}-ID`)
  expect(out.split(`${prefix}-ID`)).toHaveLength(3)
  return out
}

describe("the CSS-driven text", () => {
  const cases: [string, Mount, string | RegExp][] = [
    ["ScrollReveal", {}, "dither-reveal-word"],
    ["ScrollReveal", { props: { text: "two  words here", class: "text-lg" } }, "&nbsp;"],
    ["ScrollFloat", {}, "dither-float-char"],
    ["ScrollFloat", { props: { text: "Up", amount: 2, class: "mt-1" } }, "--dk-float: 1.4em"],
    ["FallingText", {}, "dither-fall-char"],
    ["FallingText", { props: { text: "a b", stagger: 10, duration: 200, class: "x" } }, "animation-delay: 20ms"],
    ["SplitText", {}, "dither-split-char"],
    ["SplitText", { props: { text: "a b", stagger: 5, duration: 100, replayToken: 2 } }, "&nbsp;"],
    ["Shuffle", {}, "dither-shuffle-char"],
    ["Shuffle", { props: { text: "Mix it", stagger: 20, duration: 300, class: "y" } }, "--rot"],
    ["RotatingText", {}, 'data-turn=""'],
    ["RotatingText", { props: { texts: [], interval: 100 } }, "--dk-interval: 300ms"],
    ["RotatingText", { props: { texts: ["one"], class: "font-bold" } }, "one"],
    ["TrueFocus", {}, "dk-true-focus-word"],
    ["TrueFocus", { props: { text: "single", interval: 3000, blur: 2 } }, "--dk-blur: 2px"],
    ["NumberFlow", { props: { value: 1234.5 } }, "translateY(-1em)"],
    ["NumberFlow", { props: { value: -9.876, decimals: 2, duration: 120, class: "text-xl" } }, "120ms"],
    ["TextType", {}, "dither-caret"],
    [
      "TextType",
      { props: { texts: ["Hi", "Yo"], loop: false, cursor: false, typingSpeed: 10 } },
      "--dk-to: 1000000000",
    ],
    ["TextType", { props: { texts: [], pause: 0, deletingSpeed: 5 } }, "dk-text-type"],
    ["ScrollVelocity", {}, "dk-sv-track"],
    ["ScrollVelocity", { props: { text: "GO ", baseSpeed: 10, class: "text-4xl" } }, "--dk-sv-drift: 0.100s"],
    ["LogoLoop", { props: { items: [] } }, "dither-logoloop"],
  ]
  it.each(cases)("%s renders as its Solid twin, %o", async (name, m, has) => {
    same(await render(name, m), has)
  })

  it.each<[string, string, Mount]>([
    ["CircularText", "dither-circle", {}],
    ["CircularText", "dither-circle", { props: { text: "ROUND ", duration: 4, size: 90, class: "text-ember" } }],
    ["FuzzyText", "dither-fuzz", {}],
    ["FuzzyText", "dither-fuzz", { props: { text: "NOISE", intensity: 9, class: "text-3xl" } }],
  ])("%s renders as its Solid twin, its own id tying it together", async (name, prefix, m) => {
    const [want, got] = await render(name, m)
    expect(unid(got, prefix)).toBe(unid(want, prefix))
  })

  const changes: [string, Props, Props, string | RegExp][] = [
    ["ScrollReveal", { text: "a" }, { text: "a b c" }, "--dk-n: 5"],
    ["ScrollFloat", { amount: 1 }, { amount: 3, text: "Hey" }, "--dk-float: 2.09"],
    ["RotatingText", { texts: ["a", "b"] }, { texts: ["c"], interval: 900 }, "900ms"],
    ["TrueFocus", { text: "a b" }, { text: "a b c", blur: 1 }, "--dk-n: 3"],
    ["NumberFlow", { value: 9 }, { value: 10 }, "translateY(-0em)"],
    ["NumberFlow", { value: 10 }, { value: 42, duration: 50 }, "50ms"],
    ["TextType", { cursor: true }, { cursor: false, texts: ["Only"] }, "Only"],
    ["ScrollVelocity", { baseSpeed: 60 }, { baseSpeed: 2, text: "B " }, "--dk-sv-drift: 0.500s"],
    ["FallingText", { replayToken: 0 }, { replayToken: 1, stagger: 1 }, "1ms"],
    ["Shuffle", { text: "ab" }, { text: "abc" }, "abc"],
    ["SplitText", { duration: 1 }, { duration: 2 }, "2ms"],
  ]
  it.each(changes)("%s follows a new prop as its Solid twin does", async (name, first, next, has) => {
    const keys = [...new Set([...Object.keys(first), ...Object.keys(next)])]
    same(await render(name, { props: first }, (m) => m.set(next), keys), has)
  })

  it.each(["FallingText", "Shuffle", "SplitText"])(
    "%s makes its line anew on a replay, as its Solid twin",
    async (name) => {
      const out = await both(await pair(name), async (layer) => {
        const m = await layer.mount({ props: { text: "go", replayToken: 0 } }, ["replayToken", "text"])
        const before = m.container.querySelector("span")
        await m.set({ replayToken: 1 })
        const again = m.container.querySelector("span")
        await m.set({ replayToken: 1 })
        return [before !== again, again === m.container.querySelector("span"), markup(m.container)]
      })
      expect(out[1]).toEqual(out[0])
      expect(out[1].slice(0, 2)).toEqual([true, true])
    },
  )

  it("ScrollVelocity measures again on a new size, as its Solid twin", async () => {
    const out = await both(await pair("ScrollVelocity"), async (layer) => {
      const w = world()
      let width = 400
      vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockImplementation(() => width)
      try {
        const m = await layer.mount({ props: { baseSpeed: 50 } })
        const first = markup(m.container)
        width = 800
        w.size()
        return [first, markup(m.container)]
      } finally {
        w.restore()
        vi.restoreAllMocks()
      }
    })
    expect(out[1]).toEqual(out[0])
    expect(out[1][1]).toContain("--dk-sv-drift: 4.000s")
  })
})

describe("the text that waits to be seen", () => {
  const cases: [string, Mount, string | RegExp][] = [
    ["FadeContent", { children: "Hello" }, "opacity"],
    ["FadeContent", { props: { blur: true, duration: 200, delay: 50, class: "p-2" }, children: "Hello" }, "blur"],
    ["AnimatedContent", { children: "Hello" }, "translateY(40px)"],
    [
      "AnimatedContent",
      { props: { direction: "horizontal", reverse: true, distance: "4cqw" }, children: "Hi" },
      "-4cqw",
    ],
    ["AnimatedContent", { props: { distance: "-2rem", reverse: true, delay: 10 }, children: "Hi" }, "translateY(2rem)"],
    ["BlurText", {}, "dither-blur-part"],
    ["BlurText", { props: { by: "chars", text: "a b", stagger: 10, duration: 100, class: "z" } }, "&nbsp;"],
    ["DecryptedText", {}, 'data-decrypt="masked"'],
    ["DecryptedText", { props: { text: "A B", speed: 3, chars: "xy", class: "w" } }, "dk-decrypt-column"],
    ["DecryptedText", { props: { trigger: "hover", text: "HOVER" } }, 'data-decrypt="hover"'],
    ["ScrambleText", {}, "cursor-default"],
    ["ScrambleText", { props: { text: "MIX", speed: 2, class: "text-sm" } }, 'data-decrypt="hover"'],
    ["CountUp", { props: { to: 1234 } }, 'data-count="wait"'],
    ["CountUp", { props: { to: 12.5, from: 99, decimals: 1, duration: 0, class: "q" } }, "--dk-count-dur: 1ms"],
  ]
  it.each(cases)("%s rests, and is seen, as its Solid twin, %o", async (name, m, has) => {
    const out = await both(await pair(name), async (layer) => {
      const w = world()
      try {
        const mounted = await layer.mount(m)
        const before = markup(mounted.container)
        w.show()
        await Promise.resolve()
        return [before, markup(mounted.container)]
      } finally {
        w.restore()
      }
    })
    expect(out[1]).toEqual(out[0])
    expect(out[1][0]).toMatch(has)
  })

  it.each<[string, Mount]>([
    ["FadeContent", { children: "Hello" }],
    ["BlurText", {}],
    ["DecryptedText", {}],
    ["CountUp", { props: { to: 7 } }],
  ])("%s shows at once without an observer, as its Solid twin", async (name, m) => {
    vi.stubGlobal("IntersectionObserver", undefined)
    same(await render(name, m), /shown|opacity: 1|"run"/)
  })

  it.each<[string, Props, Props]>([
    ["AnimatedContent", { distance: 10 }, { distance: 20, direction: "horizontal" }],
    ["CountUp", { to: 5 }, { to: 500, from: 600 }],
    ["DecryptedText", { text: "AB" }, { text: "ABC", speed: 0.5 }],
    ["BlurText", { text: "x" }, { text: "x y", by: "chars" }],
  ])("%s follows a new prop as its Solid twin does", async (name, first, next) => {
    vi.stubGlobal("IntersectionObserver", undefined)
    const keys = [...new Set([...Object.keys(first), ...Object.keys(next)])]
    const [want, got] = await render(name, { props: first }, (m) => m.set(next), keys)
    expect(got).toBe(want)
    expect(got.length).toBeGreaterThan(40)
  })
})

describe("the text under the pointer", () => {
  /** Each element of a row 20px apart, 10px square. */
  function rowRects() {
    vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
      const i = this.parentElement ? [...this.parentElement.children].indexOf(this) : 0
      return new DOMRect(i * 20, 0, 10, 10)
    })
  }
  const move = (target: EventTarget, x: number, y: number) =>
    target.dispatchEvent(new MouseEvent("pointermove", { clientX: x, clientY: y, bubbles: true }))

  it.each<[string, Props]>([
    ["TextPressure", {}],
    ["TextPressure", { text: "Push me", radius: 60, strength: 2, class: "text-2xl" }],
    ["VariableProximity", {}],
    ["VariableProximity", { text: "Two words", radius: 40, class: "x" }],
  ])("%s weighs its letters as its Solid twin, %o", async (name, props) => {
    const out = await both(await pair(name), async (layer) => {
      const w = world()
      rowRects()
      try {
        const m = await layer.mount({ props }, ["text", "radius"])
        const seen = [markup(m.container)]
        w.show()
        await w.frame(0)
        seen.push(markup(m.container))
        move(window, 25, 5)
        await w.frame(16)
        seen.push(markup(m.container))
        await m.set({ text: "New line", radius: 300 })
        await w.frame(32)
        seen.push(markup(m.container))
        window.dispatchEvent(new MouseEvent("pointerleave"))
        await w.frame(48)
        seen.push(markup(m.container))
        return seen
      } finally {
        w.restore()
        vi.restoreAllMocks()
      }
    })
    expect(out[1]).toEqual(out[0])
    expect(out[1][2]).toContain("font-weight")
  })

  it.each<Props>([{}, { text: "a b", class: "h-40" }])(
    "TextCursor trails the pointer as its Solid twin, %o",
    async (props) => {
      const out = await both(await pair("TextCursor"), async (layer) => {
        const w = world()
        vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue(new DOMRect(10, 10, 200, 100))
        try {
          const m = await layer.mount({ props }, ["text"])
          const seen = [markup(m.container)]
          w.show()
          const area = m.container.firstElementChild!
          move(area, 60, 40)
          for (const t of [0, 16, 32]) {
            await w.frame(t)
            seen.push(markup(m.container))
          }
          await m.set({ text: "longer text" })
          await w.frame(48)
          seen.push(markup(m.container))
          area.dispatchEvent(new MouseEvent("pointerleave", { bubbles: true }))
          await w.frame(64)
          seen.push(markup(m.container))
          return seen
        } finally {
          w.restore()
          vi.restoreAllMocks()
        }
      })
      expect(out[1]).toEqual(out[0])
      expect(out[1][3]).toContain("translate(")
    },
  )
})

describe("CurvedLoop", () => {
  it.each<Props>([{}, { text: "WAVE ", speed: 120, class: "h-20" }])(
    "runs along its wave as its Solid twin, %o",
    async (props) => {
      const out = await both(await pair("CurvedLoop"), async (layer) => {
        const w = world()
        const proto = SVGElement.prototype as unknown as { getComputedTextLength?: () => number }
        proto.getComputedTextLength = function (this: SVGElement) {
          return (this.textContent?.length ?? 0) * 7
        }
        try {
          const m = await layer.mount({ props }, ["text", "speed"])
          const seen = [unid(markup(m.container), "dither-curve")]
          w.show()
          for (const t of [0, 20, 40, 1000]) {
            await w.frame(t)
            seen.push(unid(markup(m.container), "dither-curve"))
          }
          await m.set({ speed: 30, text: "NEW " })
          await w.frame(1020)
          seen.push(unid(markup(m.container), "dither-curve"))
          return seen
        } finally {
          delete proto.getComputedTextLength
          w.restore()
        }
      })
      expect(out[1]).toEqual(out[0])
      expect(out[1][3]).toMatch(/startOffset="-[\d.]+"/)
    },
  )
})

describe("AsciiText", () => {
  /** A 2D context whose word covers the left half of its canvas. */
  function canvas() {
    const real = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function () {
      return {
        font: "",
        textBaseline: "",
        fillStyle: "",
        measureText: (text: string) => ({ width: text.length * 48 }),
        clearRect() {},
        fillText() {},
        getImageData: (_x: number, _y: number, w: number, h: number) => {
          const data = new Uint8ClampedArray(w * h * 4)
          for (let y = 0; y < h; y++)
            for (let x = 0; x < w; x++) data[(y * w + x) * 4 + 3] = x < w / 2 ? (y * 255) / h : 0
          return { data }
        },
      }
    } as unknown as typeof real
    return () => (HTMLCanvasElement.prototype.getContext = real)
  }

  it.each<Props>([{}, { text: "KIT", cols: 20, class: "text-ember" }, { cols: 1000 }])(
    "prints as its Solid twin, %o",
    async (props) => {
      const restore = canvas()
      try {
        same(await render("AsciiText", { props }, (m) => m.set({}), ["text", "cols"]), /[@#%]/)
      } finally {
        restore()
      }
    },
  )

  it("prints again on a new text, as its Solid twin", async () => {
    const restore = canvas()
    try {
      same(
        await render("AsciiText", { props: { text: "A" } }, (m) => m.set({ text: "LONGER", cols: 12 }), [
          "text",
          "cols",
        ]),
        "LONGER",
      )
    } finally {
      restore()
    }
  })
})
