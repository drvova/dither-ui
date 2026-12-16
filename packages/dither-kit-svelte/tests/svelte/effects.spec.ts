// The effects against their Solid twins: the same props and children render
// the same markup, a prop changed later changes both, and the same pointer,
// key, observer, timer and frame lead both to the same page and the same
// strokes on their canvases.
import { fireEvent } from "@testing-library/svelte"
import { createRenderEffect } from "solid-js"
import { createRawSnippet } from "svelte"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { both, layers, markup, type Layer, type Props } from "../support/parity"

const SOLID = import.meta.glob<{ default: unknown }>("../../../dither-kit/src/solid/*.tsx", { eager: true })
const SVELTE = import.meta.glob<{ default: unknown }>("../../src/effects/*.svelte", { eager: true })
const pair = (name: string) =>
  layers(
    SOLID[`../../../dither-kit/src/solid/${name}.tsx`].default as never,
    SVELTE[`../../src/effects/${name}.svelte`].default as never,
  )

/** The browser each case runs in: observers that report when told, frames
 * stepped by hand, a box of 100x50 at the origin, a clock held at `now`, and
 * every 2D context recording what it is asked to draw. */
function browser() {
  const shows: ((seen: boolean) => void)[] = []
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(private cb: IntersectionObserverCallback) {}
      observe(target: Element) {
        shows.push((seen) => this.cb([{ isIntersecting: seen, target } as IntersectionObserverEntry], this as never))
      }
      unobserve() {}
      disconnect() {}
    },
  )
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      disconnect() {}
    },
  )
  const frames = new Map<number, FrameRequestCallback>()
  let id = 0
  vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => (frames.set(++id, cb), id))
  vi.stubGlobal("cancelAnimationFrame", (n: number) => frames.delete(n))
  let now = 0
  vi.spyOn(performance, "now").mockImplementation(() => now)
  vi.spyOn(Math, "random").mockReturnValue(0.25)
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 0, 100, 50))
  const log: string[] = []
  const contexts = new WeakMap<HTMLCanvasElement, unknown>()
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(function (this: HTMLCanvasElement) {
    if (!contexts.has(this)) {
      const r = (v: unknown) => (typeof v === "number" ? Math.round(v * 1000) / 1000 : v)
      const ctx = new Proxy(
        {},
        {
          get:
            (_, key) =>
            (...args: unknown[]) =>
              void log.push(`${String(key)}(${args.map(r).join()})`),
          set: (_, key, value) => (log.push(`${String(key)}=${r(value)}`), true),
        },
      )
      contexts.set(this, ctx)
    }
    return contexts.get(this) as never
  })
  return {
    log,
    show: (seen = true) => shows.forEach((s) => s(seen)),
    /** Run the frames queued so far at `at` ms, the clock moved there too. */
    async frame(at: number) {
      now = at
      await Promise.resolve()
      const due = [...frames.values()]
      frames.clear()
      for (const cb of due) cb(at)
      await Promise.resolve()
    },
    at: (ms: number) => void (now = ms),
  }
}

let env: ReturnType<typeof browser>
beforeEach(() => void (env = browser()))
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

/** A slot holding `text` in a span, as each layer takes one. */
function slot(layer: Layer, text: string): unknown {
  if (layer.name === "svelte") return createRawSnippet(() => ({ render: () => `<span>${text}</span>` }))
  return () => Object.assign(document.createElement("span"), { textContent: text })
}

/** Generated ids, the one thing the layers may spell apart. */
const ids = (html: string) =>
  html.replace(/(dither-electric|dk-goo)-[^")]*/g, "$1-ID").replace(/dk-bouncy-.*?(-\d+")/g, "dk-bouncy-ID$1")

const dock = [
  { value: "a", label: "Home" },
  { value: "b", label: "Files", color: "red" },
  { value: "c", label: "Mail", color: "green" },
]
const bouncy = [
  { value: "a", label: "Alpha", hint: "first", icon: "A", content: "Plain a" },
  { value: "b", label: "Beta", color: "amber", content: "Plain b" },
]

type Case = { name: string; props: Props[]; children?: string }

const MARKUP: Case[] = [
  { name: "Antigravity", props: [{}, { color: "#fff", count: 3, speed: 2, class: "h-20" }], children: "Up" },
  { name: "BlobCursor", props: [{}, { color: "#fff", size: 20, lag: 0.5, class: "x" }], children: "Area" },
  { name: "ClickSpark", props: [{}, { color: "#fff", count: 4, class: "x" }], children: "Area" },
  { name: "GhostCursor", props: [{}, { color: "#fff", count: 4, size: 6, class: "x" }], children: "Area" },
  { name: "GlareHover", props: [{}, { class: "x" }], children: "Shine" },
  { name: "ImageTrail", props: [{}, { colors: ["#fff"], size: 10, class: "x" }], children: "Area" },
  { name: "PixelTrail", props: [{}, { color: "#fff", gap: 10, class: "x" }], children: "Area" },
  { name: "PixelTransition", props: [{}, { rows: 2, cols: 3, color: "#fff", class: "x" }], children: "Under" },
  { name: "SplashCursor", props: [{}, { color: "#fff", maxRadius: 20, class: "x" }], children: "Area" },
  { name: "TargetCursor", props: [{}, { color: "#fff", size: 20, class: "x" }], children: "Area" },
  { name: "Magnet", props: [{}, { strength: 1, radius: 10, class: "x" }], children: "Pull" },
  { name: "MagnetLines", props: [{}, { color: "#fff", gap: 10, lineLength: 4, class: "x" }], children: "Area" },
  { name: "StarBorder", props: [{}, { color: "#fff", speed: 2, thickness: 3, class: "x" }], children: "Star" },
  { name: "ElectricBorder", props: [{}, { color: "#fff", speed: 4, thickness: 1, class: "x" }], children: "Zap" },
  { name: "MagicRings", props: [{}, { color: "#fff", count: 2.6, duration: 1, class: "x" }], children: "Core" },
  {
    name: "OrbitImages",
    props: [{}, { items: ["x", "y"], radius: 20, duration: 4, size: 80, class: "x" }],
    children: "Sun",
  },
  { name: "StickerPeel", props: [{}, { class: "x" }], children: "Sticker" },
  { name: "GradualBlur", props: [{}, { position: "top", height: 20, strength: 8, class: "x" }], children: "Long" },
  { name: "Dock", props: [{ items: dock }, { items: dock.slice(1), magnify: 2, range: 40, class: "x" }] },
  {
    name: "GooeyMenu",
    props: [
      { items: dock },
      { items: dock, modelValue: true, direction: "left", spacing: 30, label: "More", class: "x" },
    ],
  },
  { name: "CardStack", props: [{ items: ["a", "b", "c", "d"] }, { items: ["a", "b"], depth: 3, class: "x" }] },
  { name: "BouncyAccordion", props: [{ items: bouncy }, { items: bouncy, modelValue: "b", color: "red", class: "x" }] },
  { name: "ExpandingArrow", props: [{}, { color: "red", disabled: true, class: "x", title: "Go" }], children: "Go" },
  {
    name: "ExpandTabs",
    props: [
      { tabs: dock, modelValue: "a" },
      { tabs: dock, modelValue: "b", color: "red", class: "x" },
    ],
  },
  {
    name: "SnapButton",
    props: [{}, { threshold: 10, axis: "y", color: "red", disabled: true, class: "x" }],
    children: "Pull",
  },
  {
    name: "HoldAction",
    props: [{}, { duration: 300, direction: "horizontal", color: "red", class: "x" }],
    children: "Hold",
  },
  { name: "SlideAction", props: [{}, { label: "Go", color: "red", disabled: true, class: "x" }] },
  {
    name: "Sequence",
    props: [
      {},
      { stagger: 0.1, duration: 1, loop: 2, yoyo: true, delay: 0.2, paused: true, frameRate: 12, as: "ul", class: "x" },
    ],
    children: "Step",
  },
  {
    name: "WheelPicker",
    props: [
      { options: ["a", "b", "c"], modelValue: "b" },
      { options: [{ value: "x", label: "X" }, "y"], modelValue: "y", rows: 4, label: "Pick", color: "red", class: "x" },
    ],
  },
]

beforeEach(() => {
  Element.prototype.scrollTo = function (this: Element, o?: ScrollToOptions | number) {
    if (typeof o === "object") this.scrollTop = o.top ?? 0
  } as never
  HTMLElement.prototype.setPointerCapture = () => {}
})

describe.each(MARKUP)("$name", ({ name, props, children }) => {
  it.each(props)("renders as its Solid twin, %o", async (p) => {
    const [want, got] = await both(pair(name), async (layer) =>
      ids(markup((await layer.mount({ props: p, children })).container)),
    )
    expect(got).toBe(want)
    expect(got).toMatch(/^<\w/)
  })

  it("follows a prop changed after mount", async () => {
    const [first, next] = props
    const keys = [...new Set([...Object.keys(first), ...Object.keys(next)])]
    const [want, got] = await both(pair(name), async (layer) => {
      const m = await layer.mount({ props: first, children }, keys)
      await m.set(Object.fromEntries(keys.map((k) => [k, next[k]])))
      return ids(markup(m.container))
    })
    expect(got).toBe(want)
  })
})

/** A pointer step: an event at (x, y) on the area (or the window), then a
 * frame at `at` ms. */
type Step = { at: number; type?: "pointermove" | "click" | "pointerleave"; x?: number; y?: number; on?: "window" }

/** What a layer drew, frame by frame, and its markup at the end. */
async function play(layer: Layer, props: Props, steps: Step[]): Promise<string> {
  // a browser of its own: the other layer's observers and frames stay behind
  const b = browser()
  const m = await layer.mount({ props, children: "Area" })
  b.show()
  const area = m.container.firstElementChild as HTMLElement
  const seen: string[] = []
  for (const s of steps) {
    b.at(s.at)
    if (s.type) {
      const init = { clientX: s.x ?? 0, clientY: s.y ?? 0, bubbles: true }
      const target = s.on === "window" ? window : area
      if (s.type === "click") fireEvent.click(target, init)
      else if (s.type === "pointerleave") fireEvent.pointerLeave(target, init)
      else fireEvent.pointerMove(target, init)
    }
    await b.frame(s.at)
    seen.push(b.log.splice(0).join(";"))
  }
  seen.push(markup(m.container))
  return seen.join("\n")
}

const MOVES: Step[] = [
  { at: 16 },
  { at: 32, type: "pointermove", x: 10, y: 10 },
  { at: 48, type: "pointermove", x: 40, y: 30 },
  { at: 64, type: "pointermove", x: 90, y: 45 },
  { at: 200 },
  { at: 400, type: "pointerleave" },
  { at: 900 },
]

describe.each<{ name: string; props: Props[] }>([
  { name: "Antigravity", props: [{}, { count: 5, speed: 3, color: "#123456" }] },
  { name: "BlobCursor", props: [{}, { lag: 0.5, size: 10 }] },
  { name: "GhostCursor", props: [{}, { count: 4, size: 3, color: "#123456" }] },
  { name: "ImageTrail", props: [{}, { size: 10, duration: 300, colors: [] }] },
  { name: "PixelTrail", props: [{}, { gap: 10, color: "#123456" }] },
  { name: "SplashCursor", props: [{}, { maxRadius: 10, duration: 300 }] },
  { name: "MagnetLines", props: [{}, { gap: 20, lineLength: 6 }] },
  { name: "TargetCursor", props: [{}, { size: 10 }] },
])("$name under a moving pointer", ({ name, props }) => {
  it.each(props)("draws as its Solid twin does, %o", async (p) => {
    const [want, got] = await both(pair(name), (layer) => play(layer, p, MOVES))
    expect(got).toBe(want)
    expect(got).toMatch(/\(|transform: translate\(/)
  })
})

describe("ClickSpark", () => {
  it.each<Props>([{}, { count: 3, size: 30, duration: 100, color: "#123456" }])(
    "bursts on a click as its Solid twin does, %o",
    async (p) => {
      const steps: Step[] = [
        { at: 10, type: "click", x: 20, y: 20 },
        { at: 50 },
        { at: 90, type: "click", x: 60, y: 30 },
        { at: 200 },
        { at: 700 },
        { at: 800 },
      ]
      const [want, got] = await both(pair("ClickSpark"), (layer) => play(layer, p, steps))
      expect(got).toBe(want)
      expect(got).toContain("stroke()")
    },
  )
})

describe("Magnet", () => {
  it("pulls its content toward a near pointer as its Solid twin does", async () => {
    const steps: Step[] = [{ at: 10, type: "pointermove", x: 60, y: 30, on: "window" }]
    const [want, got] = await both(pair("Magnet"), async (layer) => {
      return play(layer, { strength: 0.5 }, steps)
    })
    expect(got).toBe(want)
    expect(got).toContain("translate(5px, 2.5px)")
  })
})

/** Mounts `name` with `props`, runs `act` on its root and reports the
 * markup after each act and what its callbacks heard. */
async function drive(
  name: string,
  props: Props,
  act: (root: HTMLElement, set: (p: Props) => Promise<void>) => Promise<void> | void,
  keys: string[] = [],
  children?: string,
) {
  return both(pair(name), async (layer) => {
    const heard: unknown[] = []
    const calls: Props = {}
    for (const k of ["onSelect", "onUpdateModelValue", "onSnap", "onComplete", "onConfirm", "onAdvance"])
      calls[k] = (...a: unknown[]) => heard.push(`${k}(${JSON.stringify(a)})`)
    const m = await layer.mount({ props: { ...props, ...calls }, children }, [...Object.keys(props), ...keys])
    await act(m.container.firstElementChild as HTMLElement, m.set)
    await Promise.resolve()
    return `${heard.join()}\n${ids(markup(m.container))}`
  })
}

describe("Dock", () => {
  it("selects a pressed item as its Solid twin does", async () => {
    const [want, got] = await drive("Dock", { items: dock }, (root) => {
      fireEvent.click(root.querySelectorAll("button")[1])
    })
    expect(got).toBe(want)
    expect(got).toMatch(/^onSelect\(\["b"\]\)/)
  })
})

describe("GooeyMenu", () => {
  it("opens, picks and closes as its Solid twin does", async () => {
    const [want, got] = await drive(
      "GooeyMenu",
      { items: dock },
      async (root, set) => {
        const buttons = () => root.querySelectorAll("button")
        fireEvent.click(buttons()[3])
        await set({ modelValue: true })
        fireEvent.click(buttons()[2])
        fireEvent.keyDown(buttons()[0], { key: "Escape" })
      },
      ["modelValue"],
    )
    expect(got).toBe(want)
    expect(got).toContain('onSelect(["c"])')
  })
})

describe("BouncyAccordion", () => {
  it("opens and closes a panel as its Solid twin does, slots and all", async () => {
    const [want, got] = await both(pair("BouncyAccordion"), async (layer) => {
      const heard: string[] = []
      const m = await layer.mount(
        {
          props: {
            items: bouncy,
            slots: { b: slot(layer, "Rich b") },
            onUpdateModelValue: (v: string) => heard.push(v),
          },
        },
        ["modelValue"],
      )
      const buttons = () => m.container.querySelectorAll("button")
      fireEvent.click(buttons()[0])
      await m.set({ modelValue: "a" })
      fireEvent.click(buttons()[0])
      return `${heard}\n${ids(markup(m.container))}`
    })
    expect(got).toBe(want)
    expect(got).toMatch(/^a,\n/)
    expect(got).toContain("Rich b")
  })
})

describe("ExpandTabs", () => {
  it("asks for a pressed tab as its Solid twin does", async () => {
    const [want, got] = await drive("ExpandTabs", { tabs: dock, modelValue: "a" }, async (root, set) => {
      fireEvent.click(root.querySelectorAll("button")[2])
      await set({ modelValue: "c" })
    })
    expect(got).toBe(want)
    expect(got).toContain('aria-selected="true"')
  })
})

describe("SnapButton", () => {
  it.each<Props>([{}, { axis: "y", threshold: 20 }, { axis: "both" }, { disabled: true }])(
    "arms on a pull, fires on release and on Enter, as its Solid twin does, %o",
    async (p) => {
      const [want, got] = await drive(
        "SnapButton",
        p,
        async (root) => {
          fireEvent.pointerDown(root, { pointerId: 1, clientX: 0, clientY: 0 })
          fireEvent.pointerMove(root, { pointerId: 1, clientX: 30, clientY: 30 })
          fireEvent.pointerMove(root, { pointerId: 1, clientX: 400, clientY: 400 })
          await Promise.resolve()
          const pulled = markup(root.parentElement!)
          fireEvent.pointerUp(root, { pointerId: 1 })
          fireEvent.keyDown(root, { key: "Enter" })
          root.setAttribute("data-pulled", pulled)
        },
        [],
        "Pull",
      )
      expect(got).toBe(want)
    },
  )

  it("fires at all", async () => {
    const [, got] = await drive("SnapButton", {}, (root) => {
      fireEvent.pointerDown(root, { pointerId: 1, clientX: 0, clientY: 0 })
      fireEvent.pointerMove(root, { pointerId: 1, clientX: 400, clientY: 0 })
      fireEvent.pointerUp(root, { pointerId: 1 })
    })
    expect(got).toMatch(/^onSnap\(\[\]\)\n/)
  })
})

/** A transition's end, as the browser sends it. */
function transitionEnd(el: Element, propertyName: string) {
  const e = new Event("transitionend", { bubbles: true })
  Object.assign(e, { propertyName })
  el.dispatchEvent(e)
}

describe("HoldAction", () => {
  it.each<Props>([{}, { direction: "horizontal" }])(
    "fills while held, completes once and resets, as its Solid twin does, %o",
    async (p) => {
      vi.useFakeTimers()
      const [want, got] = await drive("HoldAction", p, async (root) => {
        const fill = root.querySelector(".dk-hold-fill")!
        const seen: string[] = []
        fireEvent.pointerDown(root)
        await Promise.resolve()
        seen.push(fill.getAttribute("data-hold") ?? "")
        transitionEnd(fill, "opacity")
        transitionEnd(fill, p.direction === "horizontal" ? "width" : "height")
        transitionEnd(fill, "height")
        await Promise.resolve()
        seen.push(markup(root))
        await vi.advanceTimersByTimeAsync(900)
        fireEvent.keyDown(root, { key: " " })
        await Promise.resolve()
        seen.push(fill.getAttribute("data-hold") ?? "")
        fireEvent.keyUp(root, { key: " " })
        await Promise.resolve()
        seen.push(fill.getAttribute("data-hold") ?? "none")
        root.setAttribute("data-seen", seen.join("|"))
      })
      expect(got).toBe(want)
      expect(got).toMatch(/^onComplete\(\[\]\)\n/)
    },
  )
})

describe("SlideAction", () => {
  it("confirms on Enter and on a full slide, and springs back, as its Solid twin does", async () => {
    vi.useFakeTimers()
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(200)
    vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(32)
    const [want, got] = await drive("SlideAction", {}, async (root) => {
      const thumb = root.querySelector("button")!
      const seen: string[] = []
      fireEvent.pointerDown(thumb, { pointerId: 1, clientX: 0 })
      fireEvent.pointerMove(thumb, { pointerId: 1, clientX: -30 })
      await Promise.resolve()
      seen.push(markup(root))
      fireEvent.pointerUp(thumb, { pointerId: 1, clientX: -30 })
      fireEvent.pointerDown(thumb, { pointerId: 2, clientX: 0 })
      fireEvent.pointerMove(thumb, { pointerId: 2, clientX: 500 })
      fireEvent.pointerUp(thumb, { pointerId: 2, clientX: 500 })
      await Promise.resolve()
      seen.push(markup(root))
      await vi.advanceTimersByTimeAsync(900)
      fireEvent.keyDown(thumb, { key: "Enter" })
      await Promise.resolve()
      seen.push(markup(root))
      root.setAttribute("data-seen", seen.join("|"))
    })
    expect(got).toBe(want)
    expect(got).toMatch(/^onConfirm\(\[\]\),onConfirm\(\[\]\)\n/)
  })
})

describe("CardStack", () => {
  it("flies a far-swiped card out and raises the next as its Solid twin does", async () => {
    vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(200)
    const [want, got] = await drive("CardStack", { items: ["a", "b", "c"] }, async (root) => {
      const top = () => root.querySelector("[role=group]") as HTMLElement
      // no move between: no velocity, the swipe's own length decides
      fireEvent.pointerDown(top(), { pointerId: 1, clientX: 0 })
      fireEvent.pointerUp(top(), { pointerId: 1, clientX: -50 })
      fireEvent.pointerDown(top(), { pointerId: 2, clientX: 0 })
      fireEvent.pointerUp(top(), { pointerId: 2, clientX: 300 })
      await Promise.resolve()
      const flying = markup(root)
      transitionEnd(top(), "transform")
      await Promise.resolve()
      root.setAttribute("data-flying", flying)
    })
    expect(got).toBe(want)
    expect(got).toMatch(/^onAdvance\(\[1\]\)\n/)
    expect(got).toContain("data-fly=&quot;right&quot;")
  })

  it("hands each card its scope as its Solid twin does", async () => {
    const [want, got] = await both(pair("CardStack"), async (layer) => {
      const show = (scope: { item: string; index: number; top: boolean }) => `${scope.item}:${scope.index}:${scope.top}`
      const children =
        layer.name === "svelte"
          ? createRawSnippet((scope: () => { item: string; index: number; top: boolean }) => ({
              render: () => `<span>${show(scope())}</span>`,
            }))
          : (scope: { item: string; index: number; top: boolean }) => {
              const el = document.createElement("span")
              createRenderEffect(() => (el.textContent = show(scope)))
              return el
            }
      return markup((await layer.mount({ props: { items: ["a", "b", "c"], children } })).container)
    })
    expect(got).toBe(want)
    expect(got).toContain("a:0:true")
  })
})

describe("WheelPicker", () => {
  it("steps under the keys, settles a scroll and follows its value, as its Solid twin does", async () => {
    vi.useFakeTimers()
    const [want, got] = await drive(
      "WheelPicker",
      { options: ["a", "b", "c", "d"], modelValue: "b" },
      async (root, set) => {
        const wheel = root.querySelector("[role=spinbutton]") as HTMLElement
        const seen: string[] = []
        fireEvent.keyDown(wheel, { key: "ArrowDown" })
        fireEvent.scroll(wheel)
        await Promise.resolve()
        seen.push(wheel.getAttribute("aria-valuenow")!)
        fireEvent.keyDown(wheel, { key: "End" })
        fireEvent.keyDown(wheel, { key: "Home" })
        wheel.scrollTop = 61
        fireEvent.scroll(wheel)
        await vi.advanceTimersByTimeAsync(120)
        seen.push(`${wheel.scrollTop}`)
        await set({ modelValue: "d" })
        fireEvent.scroll(wheel)
        await Promise.resolve()
        seen.push(`${wheel.scrollTop}`)
        fireEvent.click(wheel.children[1])
        root.setAttribute("data-seen", seen.join("|"))
      },
    )
    expect(got).toBe(want)
    expect(got).toMatch(/^onUpdateModelValue\(\["c"\]\),onUpdateModelValue\(\["d"\]\),onUpdateModelValue\(\["a"\]\)/)
  })
})

describe("Sequence", () => {
  const animation = (el: Element, type: string) => {
    const e = new Event(type, { bubbles: true })
    Object.assign(e, { animationName: "dk-seq" })
    el.dispatchEvent(e)
  }

  it("lays its stagger when it comes into view and reports each phase, as its Solid twin does", async () => {
    const [want, got] = await both(pair("Sequence"), async (layer) => {
      const heard: string[] = []
      const m = await layer.mount(
        {
          props: {
            stagger: 0.1,
            from: "end",
            onComplete: () => heard.push("done"),
            ...(layer.name === "svelte"
              ? { children: createRawSnippet(() => ({ render: () => "<i>1</i>" })) }
              : { children: () => Object.assign(document.createElement("i"), { textContent: "1" }) }),
          },
        },
        ["restartKey", "paused"],
      )
      const root = m.container.firstElementChild as HTMLElement
      const seen = [markup(m.container)]
      env.show(true)
      seen.push(markup(m.container))
      animation(root.firstElementChild!, "animationstart")
      seen.push(markup(m.container))
      animation(root.firstElementChild!, "animationend")
      seen.push(markup(m.container))
      env.show(false)
      await Promise.resolve()
      seen.push(markup(m.container))
      await m.set({ restartKey: 1, paused: true })
      seen.push(markup(m.container), heard.join())
      return seen.join("\n")
    })
    expect(got).toBe(want)
    expect(got).toContain('data-seq="done"')
    expect(got).toContain("data-seq-run")
  })
})
