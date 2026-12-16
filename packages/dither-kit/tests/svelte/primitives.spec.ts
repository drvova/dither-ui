// The primitives against their Solid twins' recorded output: the same props
// and children render the same markup, a prop changed later changes it
// alike, and the same pointer, key, focus, observer, timer and frame lead to
// the same page.
import { fireEvent } from "@testing-library/svelte"
import { createRawSnippet } from "svelte"
import { afterEach, describe, expect, it, vi } from "vitest"
import { world } from "../support/world.ts"
import Box from "../../src/svelte/primitives/Box.svelte"
import ClickOutside from "../../src/svelte/primitives/ClickOutside.svelte"
import Clipboard from "../../src/svelte/primitives/Clipboard.svelte"
import CopyableText from "../../src/svelte/primitives/CopyableText.svelte"
import Accordion from "../../src/svelte/primitives/DitherAccordion.svelte"
import Breadcrumb from "../../src/svelte/primitives/DitherBreadcrumb.svelte"
import Collapsible from "../../src/svelte/primitives/DitherCollapsible.svelte"
import Container from "../../src/svelte/primitives/DitherContainer.svelte"
import Grid from "../../src/svelte/primitives/DitherGrid.svelte"
import Kbd from "../../src/svelte/primitives/DitherKbd.svelte"
import ScrollArea from "../../src/svelte/primitives/DitherScrollArea.svelte"
import Shell from "../../src/svelte/primitives/DitherShell.svelte"
import SwipeArea from "../../src/svelte/primitives/DitherSwipeArea.svelte"
import Toolbar from "../../src/svelte/primitives/DitherToolbar.svelte"
import Divider from "../../src/svelte/primitives/Divider.svelte"
import ExternalLink from "../../src/svelte/primitives/ExternalLink.svelte"
import FocusRing from "../../src/svelte/primitives/FocusRing.svelte"
import FocusScope from "../../src/svelte/primitives/FocusScope.svelte"
import HoverArea from "../../src/svelte/primitives/HoverArea.svelte"
import Icon from "../../src/svelte/primitives/Icon.svelte"
import IconSet from "../../src/svelte/primitives/IconSet.svelte"
import Image from "../../src/svelte/primitives/Image.svelte"
import InView from "../../src/svelte/primitives/InView.svelte"
import Island from "../../src/svelte/primitives/Island.svelte"
import KbdCombo from "../../src/svelte/primitives/KbdCombo.svelte"
import Link from "../../src/svelte/primitives/Link.svelte"
import Measure from "../../src/svelte/primitives/Measure.svelte"
import Overlay from "../../src/svelte/primitives/Overlay.svelte"
import Portal from "../../src/svelte/primitives/Portal.svelte"
import Pressable from "../../src/svelte/primitives/Pressable.svelte"
import Spacer from "../../src/svelte/primitives/Spacer.svelte"
import Svg from "../../src/svelte/primitives/Svg.svelte"
import Thumbnail from "../../src/svelte/primitives/Thumbnail.svelte"
import VisuallyHidden from "../../src/svelte/primitives/VisuallyHidden.svelte"
import { both, digest, markup, svelteLayer, type Layer, type Props } from "../support/parity"
import PrimitivesScoped from "./PrimitivesScoped.svelte"
import PrimitivesSprite from "./PrimitivesSprite.svelte"

const pair = (svelte: unknown) => svelteLayer(svelte as never)

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

/** A slot holding `text` in a span. */
const slot = (text: string) => createRawSnippet(() => ({ render: () => `<span>${text}</span>` }))

/** A slot taking a scope: a span reading its `show` members, through
 * `PrimitivesScoped`, which mounts `of` with it. */
const scoped = (of: unknown, show: string[]): Props => ({ of, show })
const scopedPair = () => pair(PrimitivesScoped)

/** Generated ids, the one thing the Solid reference may spell apart. */
const ids = (html: string) =>
  html
    .replace(/dither-accordion-.*?(-\d+")/g, "dither-accordion-ID$1")
    .replace(/dither-collapsible-[^"]*"/g, 'dither-collapsible-ID"')

type Case = { name: string; svelte: unknown; props: Props[]; children?: string }

const MARKUP: Case[] = [
  {
    name: "Icon",
    svelte: Icon,
    props: [
      { name: "Copy" },
      { name: "Check", size: 24, strokeWidth: 1.5, class: "text-ember" },
      { name: "Copy", label: "Copy" },
    ],
  },
  { name: "IconSet", svelte: IconSet, props: [{}, { class: "sprite", id: "icons" }] },
  {
    name: "Link",
    svelte: Link,
    props: [{ href: "/docs" }, { href: "https://x.test", external: true, class: "text-ember", title: "out" }],
    children: "Docs",
  },
  {
    name: "ExternalLink",
    svelte: ExternalLink,
    props: [{ href: "https://x.test" }, { href: "https://x.test", iconSize: 16, class: "mt-1", id: "a" }],
    children: "Out",
  },
  {
    name: "Box",
    svelte: Box,
    props: [{}, { as: "section", class: "p-2", id: "b", "aria-label": "Box" }],
    children: "In",
  },
  {
    name: "DitherGrid",
    svelte: Grid,
    props: [{}, { cols: 3, gap: "2px" }, { min: 120, class: "mt-2" }],
    children: "Cell",
  },
  {
    name: "Spacer",
    svelte: Spacer,
    props: [{}, { axis: "x", size: "xl" }, { size: "xs", class: "bg-ember" }],
  },
  {
    name: "Svg",
    svelte: Svg,
    props: [{ viewBox: "0 0 4 4" }, { viewBox: "0 0 8 8", label: "Mark", class: "size-4" }],
  },
  {
    name: "Image",
    svelte: Image,
    props: [
      { src: "/a.png", alt: "" },
      { src: "/b.png", alt: "B", loading: "eager", decoding: "sync", width: 4, class: "c" },
    ],
  },
  {
    name: "Thumbnail",
    svelte: Thumbnail,
    props: [
      { src: "/a.png", alt: "A", href: "/a" },
      { src: "/a.png", alt: "A", href: "/a", ratio: "1", veilCell: 2, class: "w-20", title: "A frame" },
    ],
  },
  {
    name: "VisuallyHidden",
    svelte: VisuallyHidden,
    props: [{}, { focusable: true, class: "x", tabindex: 0 }],
    children: "Skip",
  },
  { name: "FocusRing", svelte: FocusRing, props: [{}, { class: "p-1" }], children: "Group" },
  {
    name: "Overlay",
    svelte: Overlay,
    props: [{}, { dim: "strong", interactive: true, class: "z-50", id: "o" }, { dim: "none" }],
    children: "Scrim",
  },
  {
    name: "Pressable",
    svelte: Pressable,
    props: [
      {},
      { variant: "outline" },
      { variant: "ghost", disabled: true },
      { variant: "plain", type: "submit", class: "x" },
    ],
    children: "Press",
  },
  { name: "DitherKbd", svelte: Kbd, props: [{}, { class: "x" }], children: "K" },
  {
    name: "KbdCombo",
    svelte: KbdCombo,
    props: [{}, { keys: ["Ctrl", "", "Shift", "P"], separator: "-", class: "x" }, { keys: ["Esc"] }],
  },
  {
    name: "DitherScrollArea",
    svelte: ScrollArea,
    props: [{}, { class: "h-20" }],
    children: "Long",
  },
  {
    name: "DitherBreadcrumb",
    svelte: Breadcrumb,
    props: [
      { items: [{ label: "Home", href: "/" }, { label: "Docs" }, { label: "Kit", href: "/kit" }] },
      { items: [{ label: "Only", href: "/" }], separator: ">", class: "x" },
    ],
  },
  { name: "Divider", svelte: Divider, props: [{}, { orientation: "vertical", class: "x" }] },
  {
    name: "DitherSwipeArea",
    svelte: SwipeArea,
    props: [{}, { side: "left", size: 24 }, { side: "bottom", size: 10 }],
  },
  { name: "Measure", svelte: Measure, props: [{}, { class: "x", id: "m" }], children: "Box" },
  { name: "ClickOutside", svelte: ClickOutside, props: [{}, { class: "x" }], children: "In" },
  {
    name: "FocusScope",
    svelte: FocusScope,
    props: [{}, { class: "x", id: "s" }],
    children: "Scope",
  },
  { name: "DitherToolbar", svelte: Toolbar, props: [{}, { label: "Tools" }], children: "Tools" },
  {
    name: "Island",
    svelte: Island,
    props: [{}, { modelValue: true, label: "Deploy", color: "amber", class: "x" }, { live: false }],
    children: "Detail",
  },
]

describe.each(MARKUP)("$name", ({ svelte, props, children }) => {
  it.each(props)("renders as its Solid twin, %o", async (p) => {
    const [want, got] = await both(pair(svelte), async (layer) =>
      markup((await layer.mount({ props: p, children })).container),
    )
    expect(got).toBe(want)
    expect(got).toMatch(/^<\w/)
  })

  it("follows a prop changed after mount", async () => {
    const [first, ...rest] = props
    const next = rest[0] ?? { class: "later" }
    const keys = [...new Set([...Object.keys(first), ...Object.keys(next)])]
    const [want, got] = await both(pair(svelte), async (layer) => {
      const m = await layer.mount({ props: first, children })
      await m.set(Object.fromEntries(keys.map((k) => [k, next[k]])))
      return markup(m.container)
    })
    expect(got).toBe(want)
  })
})

describe("Icon", () => {
  it("draws one <use> under a sprite as its Solid twin does", async () => {
    for (const sprite of ["", "/icons.svg", null]) {
      const [want, got] = await both(pair(PrimitivesSprite), async (layer) =>
        markup((await layer.mount({ props: { name: "Copy", sprite } })).container),
      )
      expect(got).toBe(want)
      expect(got).toContain(sprite === null ? "<path" : "<use")
    }
  })

  it("throws on an unknown name in both layers", async () => {
    const layer = pair(Icon)
    await expect(layer.mount({ props: { name: "Nope" } })).rejects.toThrow(/unknown icon/)
    layer.done()
  })
})

describe("Portal", () => {
  it.each<Props>([{}, { to: "#target" }, { disabled: true }])(
    "mounts its slot where its Solid twin does, %o",
    async (p) => {
      const target = document.createElement("section")
      target.id = "target"
      document.body.append(target)
      try {
        const [want, got] = await both(pair(Portal), async (layer) => {
          await layer.mount({ props: p, children: "Away" })
          return markup(document.body)
        })
        // the reference's page still held Solid's emptied render root ahead of the target
        expect(got).toBe(want.replace(/^<div><\/div>/, ""))
        expect(got).toContain("Away")
        expect(markup(document.body)).not.toContain("Away")
      } finally {
        target.remove()
      }
    },
  )
})

describe("DitherShell", () => {
  const shell = (filled: boolean): Props =>
    filled
      ? {
          topbar: slot("Top"),
          aside: slot("Side"),
          statusbar: slot("Status"),
          frame: true,
          class: "x",
        }
      : {}

  it.each([false, true])("renders as its Solid twin, every region filled: %s", async (filled) => {
    const [want, got] = await both(pair(Shell), async (layer) =>
      markup((await layer.mount({ props: shell(filled), children: "Body" })).container),
    )
    expect(got).toBe(want)
    expect(got).toContain("<main")
  })

  it("is a plain block inside another main, the same nodes moved", async () => {
    document.body.setAttribute("role", "main")
    try {
      const [want, got] = await both(pair(Shell), async (layer) => {
        const m = await layer.mount({ props: { aside: slot("Side") }, children: "Body" })
        const body = m.container.querySelector("span:last-child")
        await new Promise((r) => setTimeout(r))
        const after = [...m.container.querySelectorAll("span")].find((s) => s.textContent === "Body")
        await m.set({ aside: undefined })
        return `${body === after}|${markup(m.container)}`
      })
      expect(got).toBe(want)
      expect(got).not.toContain("<main")
      expect(got).toMatch(/^true\|/)
    } finally {
      document.body.removeAttribute("role")
    }
  })
})

describe("Island", () => {
  it("asks to open on a press and to close on Escape, as its Solid twin does", async () => {
    const [want, got] = await both(pair(Island), async (layer) => {
      const asked: boolean[] = []
      const m = await layer.mount({
        props: { onUpdateModelValue: (v: boolean) => asked.push(v), compact: slot("Row") },
        children: "Panel",
      })
      fireEvent.click(m.container.querySelector("button")!)
      await m.set({ modelValue: true })
      fireEvent.keyDown(m.container.querySelector("button")!, { key: "Escape" })
      return `${asked}|${markup(m.container)}`
    })
    expect(got).toBe(want)
    expect(got).toMatch(/^true,false\|/)
  })
})

describe("HoverArea", () => {
  it("hands its slot the pointer and focus as its Solid twin does", async () => {
    const [want, got] = await both(scopedPair(), async (layer) => {
      const m = await layer.mount({ props: { class: "x", ...scoped(HoverArea, ["hovered", "focused"]) } })
      const root = m.container.firstElementChild!
      const seen = [markup(m.container)]
      fireEvent.pointerEnter(root)
      fireEvent.focusIn(root)
      await Promise.resolve()
      seen.push(markup(m.container))
      fireEvent.pointerLeave(root)
      await Promise.resolve()
      seen.push(markup(m.container))
      return seen.join("\n")
    })
    expect(got).toBe(want)
    expect(got).toContain("hovered:true focused:true")
  })
})

describe("InView", () => {
  it.each<Props>([{}, { once: false }])("follows the observer as its Solid twin does, %o", async (p) => {
    const [want, got] = await both(scopedPair(), async (layer) => {
      let report: ((seen: boolean) => void) | undefined
      vi.stubGlobal(
        "IntersectionObserver",
        class {
          constructor(cb: IntersectionObserverCallback) {
            report = (seen) => cb([{ isIntersecting: seen } as IntersectionObserverEntry], this as never)
          }
          observe() {}
          disconnect() {
            report = undefined
          }
        },
      )
      const calls: string[] = []
      const m = await layer.mount({
        props: {
          ...p,
          onEnter: () => calls.push("enter"),
          onLeave: () => calls.push("leave"),
          ...scoped(InView, ["inView"]),
        },
      })
      const seen = [markup(m.container)]
      report?.(true)
      await Promise.resolve()
      seen.push(markup(m.container))
      report?.(false)
      await Promise.resolve()
      seen.push(markup(m.container), calls.join())
      return seen.join("\n")
    })
    expect(got).toBe(want)
    expect(got).toContain("inView:true")
  })
})

describe("ClickOutside", () => {
  it("hears a press outside, never inside, as its Solid twin does", async () => {
    const [want, got] = await both(pair(ClickOutside), async (layer) => {
      const heard: string[] = []
      const m = await layer.mount({
        props: { onOutside: (e: Event) => heard.push((e.target as Element).tagName) },
        children: "In",
      })
      fireEvent.pointerDown(m.container.querySelector("span")!)
      fireEvent.pointerDown(document.body)
      await m.set({ enabled: false })
      fireEvent.pointerDown(document.body)
      return heard.join()
    })
    expect(got).toBe(want)
    expect(got).toBe("BODY")
  })
})

describe("FocusScope", () => {
  const buttons = () => {
    const html = '<button id="one">1</button><button id="two">2</button><button hidden>3</button>'
    return createRawSnippet(() => ({ render: () => `<div>${html}</div>` }))
  }

  it.each<Props>([{}, { trapped: false }, { autofocus: false, restoreFocus: false }])(
    "takes focus in, keeps Tab inside and hands it back, as its Solid twin does, %o",
    async (p) => {
      const outside = document.createElement("button")
      outside.id = "outside"
      document.body.append(outside)
      try {
        const [want, got] = await both(pair(FocusScope), async (layer) => {
          outside.focus()
          const m = await layer.mount({ props: { ...p, children: buttons() } })
          await new Promise((r) => setTimeout(r))
          const scope = m.container.firstElementChild as HTMLElement
          const seen = [document.activeElement?.id]
          fireEvent.keyDown(scope, { key: "Tab" })
          seen.push(document.activeElement?.id)
          ;(scope.querySelector("#two") as HTMLElement).focus()
          fireEvent.keyDown(scope, { key: "Tab" })
          seen.push(document.activeElement?.id)
          fireEvent.keyDown(scope, { key: "Tab", shiftKey: true })
          seen.push(document.activeElement?.id)
          layer.done()
          seen.push(document.activeElement?.id || "none")
          return seen.join()
        })
        expect(got).toBe(want)
        expect(got).toMatch(/two/)
      } finally {
        outside.remove()
      }
    },
  )
})

describe("DitherToolbar", () => {
  it("roves its buttons under the arrows as its Solid twin does", async () => {
    const [want, got] = await both(pair(Toolbar), async (layer) => {
      const m = await layer.mount({ props: { label: "Tools", children: slot("") } })
      const tb = m.container.querySelector("[role=toolbar]") as HTMLElement
      tb.append(...[..."abc"].map((t) => Object.assign(document.createElement("button"), { textContent: t })))
      const btns = [...tb.querySelectorAll("button")]
      btns[0].focus()
      const seen: string[] = []
      for (const key of ["ArrowRight", "ArrowRight", "ArrowRight", "ArrowLeft", "End", "Home"]) {
        fireEvent.keyDown(document.activeElement!, { key })
        seen.push(`${document.activeElement?.textContent}:${btns.map((b) => b.tabIndex).join("")}`)
      }
      return seen.join()
    })
    expect(got).toBe(want)
    expect(got).toContain("b:-10-1")
  })
})

describe("DitherSwipeArea", () => {
  it.each<Props>([{}, { side: "left" }, { side: "bottom", threshold: 10 }, { disabled: true }])(
    "opens on an inward swipe as its Solid twin does, %o",
    async (p) => {
      HTMLElement.prototype.setPointerCapture = () => {}
      const [want, got] = await both(pair(SwipeArea), async (layer) => {
        let opened = 0
        const m = await layer.mount({ props: { ...p, onOpen: () => opened++ } })
        const strip = m.container.firstElementChild!
        fireEvent.pointerDown(strip, { clientX: 100, clientY: 100, pointerId: 1 })
        for (const d of [-10, -30, 30, -40]) fireEvent.pointerMove(strip, { clientX: 100 + d, clientY: 100 + d })
        return opened
      })
      expect(got).toBe(want)
      expect(got).toBe(p.disabled ? 0 : 1)
    },
  )
})

describe("Clipboard", () => {
  it("copies on a press, announces it and lets it go, as its Solid twin does", async () => {
    vi.useFakeTimers()
    const writes: string[] = []
    vi.stubGlobal("navigator", { clipboard: { writeText: async (t: string) => void writes.push(t) } })
    const [want, got] = await both(scopedPair(), async (layer) => {
      const copied: string[] = []
      const m = await layer.mount({
        props: { value: "npm i", onCopied: (v: string) => copied.push(v), ...scoped(Clipboard, ["copied"]) },
      })
      const seen = [markup(m.container)]
      fireEvent.click(m.container.querySelector("span")!)
      await vi.advanceTimersByTimeAsync(0)
      seen.push(markup(m.container))
      await vi.advanceTimersByTimeAsync(1500)
      seen.push(markup(m.container), copied.join())
      return seen.join("\n")
    })
    expect(got).toBe(want)
    expect(got).toContain("Copied to clipboard")
    expect(writes).toEqual(["npm i"])
  })
})

describe("CopyableText", () => {
  it.each<Props>([{ value: "a" }, { value: "b", label: "Copy id", size: 12, class: "x" }])(
    "renders, copies and flips as its Solid twin does, %o",
    async (p) => {
      vi.useFakeTimers()
      vi.stubGlobal("navigator", { clipboard: { writeText: async () => {} } })
      const [want, got] = await both(scopedPair(), async (layer) => {
        const m = await layer.mount({ props: { ...p, ...scoped(CopyableText, ["copied"]) } })
        const seen = [markup(m.container)]
        fireEvent.click(m.container.querySelector("button")!)
        await vi.advanceTimersByTimeAsync(0)
        seen.push(markup(m.container))
        return seen.join("\n")
      })
      expect(got).toBe(want)
      expect(got).toContain('aria-label="Copied"')
    },
  )
})

/** A ResizeObserver whose reports the spec sends: a content box of `w`x`h`. */
function sizes() {
  const reports: ((w: number, h: number) => void)[] = []
  vi.stubGlobal(
    "ResizeObserver",
    class {
      constructor(cb: ResizeObserverCallback) {
        reports.push((w, h) => cb([{ contentRect: { width: w, height: h } } as ResizeObserverEntry], this as never))
      }
      observe() {}
      disconnect() {}
    },
  )
  return (w: number, h: number) => reports.forEach((r) => r(w, h))
}

describe("Measure", () => {
  it("reports its box as its Solid twin does", async () => {
    const [want, got] = await both(pair(Measure), async (layer) => {
      const report = sizes()
      const seen: string[] = []
      await layer.mount({
        props: { onResize: (s: { width: number; height: number }) => seen.push(`${s.width}x${s.height}`) },
      })
      report(10.4, 20.6)
      report(300, 1)
      return seen.join()
    })
    expect(got).toBe(want)
    expect(got).toBe("10x21,300x1")
  })
})

describe("DitherContainer", () => {
  it.each<Props>([{}, { step: 50, name: "card", as: "section", class: "x" }, { scale: { s: 0, l: 400 } }])(
    "measures, resolves and hands on its bucket as its Solid twin does, %o",
    async (p) => {
      const [want, got] = await both(scopedPair(), async (layer) => {
        const w = world()
        const report = sizes()
        try {
          const m = await layer.mount({
            props: { ...p, ...scoped(Container, ["size", "index", "matches", "width", "height"]) },
          })
          const seen = [markup(m.container)]
          report(375.4, 120)
          await w.frame(16)
          seen.push(markup(m.container))
          report(800, 90)
          await w.frame(32)
          await Promise.resolve()
          seen.push(markup(m.container))
          return seen.join("\n")
        } finally {
          w.restore()
        }
      })
      expect(got).toBe(want)
      expect(got).toContain("width:800")
    },
  )
})

/** Rails painted at a height (jsdom lays nothing out), frame by frame. */
async function rails(layer: Layer, props: Props, next: Props) {
  const w = world()
  vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(40)
  try {
    const m = await layer.mount({ props, children: "Panel" })
    const paint = () =>
      [...m.container.querySelectorAll("canvas")].map((c) => `${c.width}x${c.height}:${digest(w.shown(c).data)}`).join()
    const seen = [paint()]
    await w.frame(16)
    seen.push(paint())
    await m.set(next)
    seen.push(paint(), ids(markup(m.container)))
    return seen.join("\n")
  } finally {
    w.restore()
  }
}

describe("DitherCollapsible", () => {
  it("paints its rail and opens as its Solid twin does", async () => {
    const [want, got] = await both(pair(Collapsible), (layer) =>
      rails(layer, { title: "More" }, { modelValue: true, color: "amber" }),
    )
    expect(got).toBe(want)
    expect(got).toMatch(/^300x150:none\n1x20:/)
    expect(got).toContain('aria-expanded="true"')
  })

  it("asks to toggle on a press", async () => {
    const [want, got] = await both(pair(Collapsible), async (layer) => {
      const asked: boolean[] = []
      const m = await layer.mount({ props: { title: "More", onUpdateModelValue: (v: boolean) => asked.push(v) } })
      fireEvent.click(m.container.querySelector("button")!)
      return asked.join()
    })
    expect(got).toBe(want)
    expect(got).toBe("true")
  })
})

describe("DitherAccordion", () => {
  const items = [
    { value: "a", title: "First" },
    { value: "b", title: "Second" },
  ]

  it("paints its rails and opens as its Solid twin does", async () => {
    const [want, got] = await both(pair(Accordion), (layer) =>
      rails(
        layer,
        { items, modelValue: "a", slots: { a: slot("A"), b: slot("B") } },
        { modelValue: ["a", "b"], type: "multiple", color: "red" },
      ),
    )
    expect(got).toBe(want)
    expect(got).toMatch(/^300x150:none,300x150:none\n1x20:/)
  })

  it.each<Props>([
    { type: "single", modelValue: "a" },
    { type: "single", modelValue: "" },
    { type: "multiple", modelValue: ["a"] },
    { type: "multiple", modelValue: "b" },
  ])("asks for the next value as its Solid twin does, %o", async (p) => {
    const [want, got] = await both(pair(Accordion), async (layer) => {
      const asked: unknown[] = []
      const m = await layer.mount({ props: { items, ...p, onUpdateModelValue: (v: unknown) => asked.push(v) } })
      for (const b of m.container.querySelectorAll("button")) fireEvent.click(b)
      return JSON.stringify(asked)
    })
    expect(got).toBe(want)
    expect(got).not.toBe("[]")
  })
})
