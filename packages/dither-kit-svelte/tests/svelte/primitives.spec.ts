// The primitives against their Solid twins: the same props and children
// render the same markup, a prop changed later changes both, and the same
// pointer, key, focus, observer, timer and frame lead both to the same page.
import { fireEvent } from "@testing-library/svelte"
import { createComponent, createRenderEffect } from "solid-js"
import { createRawSnippet } from "svelte"
import { afterEach, describe, expect, it, vi } from "vitest"
import { world } from "@dither-ui/kit/testing/world.ts"
import SolidBox from "@dither-ui/kit/solid/Box.tsx"
import SolidClickOutside from "@dither-ui/kit/solid/ClickOutside.tsx"
import SolidClipboard from "@dither-ui/kit/solid/Clipboard.tsx"
import SolidCopyableText from "@dither-ui/kit/solid/CopyableText.tsx"
import SolidAccordion from "@dither-ui/kit/solid/DitherAccordion.tsx"
import SolidBreadcrumb from "@dither-ui/kit/solid/DitherBreadcrumb.tsx"
import SolidCollapsible from "@dither-ui/kit/solid/DitherCollapsible.tsx"
import SolidContainer from "@dither-ui/kit/solid/DitherContainer.tsx"
import SolidGrid from "@dither-ui/kit/solid/DitherGrid.tsx"
import SolidKbd from "@dither-ui/kit/solid/DitherKbd.tsx"
import SolidScrollArea from "@dither-ui/kit/solid/DitherScrollArea.tsx"
import SolidShell from "@dither-ui/kit/solid/DitherShell.tsx"
import SolidSwipeArea from "@dither-ui/kit/solid/DitherSwipeArea.tsx"
import SolidToolbar from "@dither-ui/kit/solid/DitherToolbar.tsx"
import SolidDivider from "@dither-ui/kit/solid/Divider.tsx"
import SolidExternalLink from "@dither-ui/kit/solid/ExternalLink.tsx"
import SolidFocusRing from "@dither-ui/kit/solid/FocusRing.tsx"
import SolidFocusScope from "@dither-ui/kit/solid/FocusScope.tsx"
import SolidHoverArea from "@dither-ui/kit/solid/HoverArea.tsx"
import SolidIcon, { IconSprite as SolidIconSprite } from "@dither-ui/kit/solid/Icon.tsx"
import SolidIconSet from "@dither-ui/kit/solid/IconSet.tsx"
import SolidImage from "@dither-ui/kit/solid/Image.tsx"
import SolidInView from "@dither-ui/kit/solid/InView.tsx"
import SolidIsland from "@dither-ui/kit/solid/Island.tsx"
import SolidKbdCombo from "@dither-ui/kit/solid/KbdCombo.tsx"
import SolidLink from "@dither-ui/kit/solid/Link.tsx"
import SolidMeasure from "@dither-ui/kit/solid/Measure.tsx"
import SolidOverlay from "@dither-ui/kit/solid/Overlay.tsx"
import SolidPortal from "@dither-ui/kit/solid/Portal.tsx"
import SolidPressable from "@dither-ui/kit/solid/Pressable.tsx"
import SolidSpacer from "@dither-ui/kit/solid/Spacer.tsx"
import SolidSvg from "@dither-ui/kit/solid/Svg.tsx"
import SolidThumbnail from "@dither-ui/kit/solid/Thumbnail.tsx"
import SolidVisuallyHidden from "@dither-ui/kit/solid/VisuallyHidden.tsx"
import Box from "../../src/primitives/Box.svelte"
import ClickOutside from "../../src/primitives/ClickOutside.svelte"
import Clipboard from "../../src/primitives/Clipboard.svelte"
import CopyableText from "../../src/primitives/CopyableText.svelte"
import Accordion from "../../src/primitives/DitherAccordion.svelte"
import Breadcrumb from "../../src/primitives/DitherBreadcrumb.svelte"
import Collapsible from "../../src/primitives/DitherCollapsible.svelte"
import Container from "../../src/primitives/DitherContainer.svelte"
import Grid from "../../src/primitives/DitherGrid.svelte"
import Kbd from "../../src/primitives/DitherKbd.svelte"
import ScrollArea from "../../src/primitives/DitherScrollArea.svelte"
import Shell from "../../src/primitives/DitherShell.svelte"
import SwipeArea from "../../src/primitives/DitherSwipeArea.svelte"
import Toolbar from "../../src/primitives/DitherToolbar.svelte"
import Divider from "../../src/primitives/Divider.svelte"
import ExternalLink from "../../src/primitives/ExternalLink.svelte"
import FocusRing from "../../src/primitives/FocusRing.svelte"
import FocusScope from "../../src/primitives/FocusScope.svelte"
import HoverArea from "../../src/primitives/HoverArea.svelte"
import Icon from "../../src/primitives/Icon.svelte"
import IconSet from "../../src/primitives/IconSet.svelte"
import Image from "../../src/primitives/Image.svelte"
import InView from "../../src/primitives/InView.svelte"
import Island from "../../src/primitives/Island.svelte"
import KbdCombo from "../../src/primitives/KbdCombo.svelte"
import Link from "../../src/primitives/Link.svelte"
import Measure from "../../src/primitives/Measure.svelte"
import Overlay from "../../src/primitives/Overlay.svelte"
import Portal from "../../src/primitives/Portal.svelte"
import Pressable from "../../src/primitives/Pressable.svelte"
import Spacer from "../../src/primitives/Spacer.svelte"
import Svg from "../../src/primitives/Svg.svelte"
import Thumbnail from "../../src/primitives/Thumbnail.svelte"
import VisuallyHidden from "../../src/primitives/VisuallyHidden.svelte"
import { both, digest, layers, markup, type Layer, type Props } from "../support/parity"
import PrimitivesScoped from "./PrimitivesScoped.svelte"
import PrimitivesSprite from "./PrimitivesSprite.svelte"

const pair = (solid: unknown, svelte: unknown) => layers(solid as never, svelte as never)

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

/** A slot holding `text` in a span, as each layer takes one. */
function slot(layer: Layer, text: string): unknown {
  if (layer.name === "svelte") return createRawSnippet(() => ({ render: () => `<span>${text}</span>` }))
  return () => {
    const el = document.createElement("span")
    el.textContent = text
    return el
  }
}

/** A slot taking a scope: a span reading its `show` members. Svelte's goes
 * through `PrimitivesScoped`, which mounts `of` with it. */
function scoped(layer: Layer, of: unknown, show: string[]): Props {
  if (layer.name === "svelte") return { of, show }
  return {
    children: (scope: Record<string, unknown>) => {
      const el = document.createElement("span")
      createRenderEffect(() => (el.textContent = show.map((k) => `${k}:${scope[k]}`).join(" ")))
      return el
    },
  }
}
const scopedPair = (solid: unknown) => pair(solid, PrimitivesScoped)

/** Generated ids, the one thing the layers may spell apart. */
const ids = (html: string) =>
  html
    .replace(/dither-accordion-.*?(-\d+")/g, "dither-accordion-ID$1")
    .replace(/dither-collapsible-[^"]*"/g, 'dither-collapsible-ID"')

type Case = { name: string; solid: unknown; svelte: unknown; props: Props[]; children?: string }

const MARKUP: Case[] = [
  {
    name: "Icon",
    solid: SolidIcon,
    svelte: Icon,
    props: [
      { name: "Copy" },
      { name: "Check", size: 24, strokeWidth: 1.5, class: "text-ember" },
      { name: "Copy", label: "Copy" },
    ],
  },
  { name: "IconSet", solid: SolidIconSet, svelte: IconSet, props: [{}, { class: "sprite", id: "icons" }] },
  {
    name: "Link",
    solid: SolidLink,
    svelte: Link,
    props: [{ href: "/docs" }, { href: "https://x.test", external: true, class: "text-ember", title: "out" }],
    children: "Docs",
  },
  {
    name: "ExternalLink",
    solid: SolidExternalLink,
    svelte: ExternalLink,
    props: [{ href: "https://x.test" }, { href: "https://x.test", iconSize: 16, class: "mt-1", id: "a" }],
    children: "Out",
  },
  {
    name: "Box",
    solid: SolidBox,
    svelte: Box,
    props: [{}, { as: "section", class: "p-2", id: "b", "aria-label": "Box" }],
    children: "In",
  },
  {
    name: "DitherGrid",
    solid: SolidGrid,
    svelte: Grid,
    props: [{}, { cols: 3, gap: "2px" }, { min: 120, class: "mt-2" }],
    children: "Cell",
  },
  {
    name: "Spacer",
    solid: SolidSpacer,
    svelte: Spacer,
    props: [{}, { axis: "x", size: "xl" }, { size: "xs", class: "bg-ember" }],
  },
  {
    name: "Svg",
    solid: SolidSvg,
    svelte: Svg,
    props: [{ viewBox: "0 0 4 4" }, { viewBox: "0 0 8 8", label: "Mark", class: "size-4" }],
  },
  {
    name: "Image",
    solid: SolidImage,
    svelte: Image,
    props: [
      { src: "/a.png", alt: "" },
      { src: "/b.png", alt: "B", loading: "eager", decoding: "sync", width: 4, class: "c" },
    ],
  },
  {
    name: "Thumbnail",
    solid: SolidThumbnail,
    svelte: Thumbnail,
    props: [
      { src: "/a.png", alt: "A", href: "/a" },
      { src: "/a.png", alt: "A", href: "/a", ratio: "1", veilCell: 2, class: "w-20", title: "A frame" },
    ],
  },
  {
    name: "VisuallyHidden",
    solid: SolidVisuallyHidden,
    svelte: VisuallyHidden,
    props: [{}, { focusable: true, class: "x", tabindex: 0 }],
    children: "Skip",
  },
  { name: "FocusRing", solid: SolidFocusRing, svelte: FocusRing, props: [{}, { class: "p-1" }], children: "Group" },
  {
    name: "Overlay",
    solid: SolidOverlay,
    svelte: Overlay,
    props: [{}, { dim: "strong", interactive: true, class: "z-50", id: "o" }, { dim: "none" }],
    children: "Scrim",
  },
  {
    name: "Pressable",
    solid: SolidPressable,
    svelte: Pressable,
    props: [
      {},
      { variant: "outline" },
      { variant: "ghost", disabled: true },
      { variant: "plain", type: "submit", class: "x" },
    ],
    children: "Press",
  },
  { name: "DitherKbd", solid: SolidKbd, svelte: Kbd, props: [{}, { class: "x" }], children: "K" },
  {
    name: "KbdCombo",
    solid: SolidKbdCombo,
    svelte: KbdCombo,
    props: [{}, { keys: ["Ctrl", "", "Shift", "P"], separator: "-", class: "x" }, { keys: ["Esc"] }],
  },
  {
    name: "DitherScrollArea",
    solid: SolidScrollArea,
    svelte: ScrollArea,
    props: [{}, { class: "h-20" }],
    children: "Long",
  },
  {
    name: "DitherBreadcrumb",
    solid: SolidBreadcrumb,
    svelte: Breadcrumb,
    props: [
      { items: [{ label: "Home", href: "/" }, { label: "Docs" }, { label: "Kit", href: "/kit" }] },
      { items: [{ label: "Only", href: "/" }], separator: ">", class: "x" },
    ],
  },
  { name: "Divider", solid: SolidDivider, svelte: Divider, props: [{}, { orientation: "vertical", class: "x" }] },
  {
    name: "DitherSwipeArea",
    solid: SolidSwipeArea,
    svelte: SwipeArea,
    props: [{}, { side: "left", size: 24 }, { side: "bottom", size: 10 }],
  },
  { name: "Measure", solid: SolidMeasure, svelte: Measure, props: [{}, { class: "x", id: "m" }], children: "Box" },
  { name: "ClickOutside", solid: SolidClickOutside, svelte: ClickOutside, props: [{}, { class: "x" }], children: "In" },
  {
    name: "FocusScope",
    solid: SolidFocusScope,
    svelte: FocusScope,
    props: [{}, { class: "x", id: "s" }],
    children: "Scope",
  },
  { name: "DitherToolbar", solid: SolidToolbar, svelte: Toolbar, props: [{}, { label: "Tools" }], children: "Tools" },
  {
    name: "Island",
    solid: SolidIsland,
    svelte: Island,
    props: [{}, { modelValue: true, label: "Deploy", color: "amber", class: "x" }, { live: false }],
    children: "Detail",
  },
]

describe.each(MARKUP)("$name", ({ solid, svelte, props, children }) => {
  it.each(props)("renders as its Solid twin, %o", async (p) => {
    const [want, got] = await both(pair(solid, svelte), async (layer) =>
      markup((await layer.mount({ props: p, children })).container),
    )
    expect(got).toBe(want)
    expect(got).toMatch(/^<\w/)
  })

  it("follows a prop changed after mount", async () => {
    const [first, ...rest] = props
    const next = rest[0] ?? { class: "later" }
    const keys = [...new Set([...Object.keys(first), ...Object.keys(next)])]
    const [want, got] = await both(pair(solid, svelte), async (layer) => {
      const m = await layer.mount({ props: first, children }, keys)
      await m.set(Object.fromEntries(keys.map((k) => [k, next[k]])))
      return markup(m.container)
    })
    expect(got).toBe(want)
  })
})

describe("Icon", () => {
  it("draws one <use> under a sprite as its Solid twin does", async () => {
    const SolidSprited = (p: Props) =>
      createComponent(SolidIconSprite.Provider, {
        value: p.sprite as string | null,
        get children() {
          return createComponent(SolidIcon, p as never)
        },
      })
    for (const sprite of ["", "/icons.svg", null]) {
      const [want, got] = await both(pair(SolidSprited, PrimitivesSprite), async (layer) =>
        markup((await layer.mount({ props: { name: "Copy", sprite } })).container),
      )
      expect(got).toBe(want)
      expect(got).toContain(sprite === null ? "<path" : "<use")
    }
  })

  it("throws on an unknown name in both layers", async () => {
    for (const layer of pair(SolidIcon, Icon)) {
      await expect(layer.mount({ props: { name: "Nope" } })).rejects.toThrow(/unknown icon/)
      layer.done()
    }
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
        const [want, got] = await both(pair(SolidPortal, Portal), async (layer) => {
          await layer.mount({ props: p, children: "Away" })
          return markup(document.body)
        })
        expect(got).toBe(want)
        expect(got).toContain("Away")
        expect(markup(document.body)).not.toContain("Away")
      } finally {
        target.remove()
      }
    },
  )
})

describe("DitherShell", () => {
  const shell = (layer: Layer, filled: boolean): Props =>
    filled
      ? {
          topbar: slot(layer, "Top"),
          aside: slot(layer, "Side"),
          statusbar: slot(layer, "Status"),
          frame: true,
          class: "x",
        }
      : {}

  it.each([false, true])("renders as its Solid twin, every region filled: %s", async (filled) => {
    const [want, got] = await both(pair(SolidShell, Shell), async (layer) =>
      markup((await layer.mount({ props: shell(layer, filled), children: "Body" })).container),
    )
    expect(got).toBe(want)
    expect(got).toContain("<main")
  })

  it("is a plain block inside another main, the same nodes moved", async () => {
    document.body.setAttribute("role", "main")
    try {
      const [want, got] = await both(pair(SolidShell, Shell), async (layer) => {
        const m = await layer.mount({ props: { aside: slot(layer, "Side") }, children: "Body" }, ["aside"])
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
    const [want, got] = await both(pair(SolidIsland, Island), async (layer) => {
      const asked: boolean[] = []
      const m = await layer.mount(
        {
          props: { onUpdateModelValue: (v: boolean) => asked.push(v), compact: slot(layer, "Row") },
          children: "Panel",
        },
        ["modelValue"],
      )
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
    const [want, got] = await both(scopedPair(SolidHoverArea), async (layer) => {
      const m = await layer.mount({ props: { class: "x", ...scoped(layer, HoverArea, ["hovered", "focused"]) } })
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
    const [want, got] = await both(scopedPair(SolidInView), async (layer) => {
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
          ...scoped(layer, InView, ["inView"]),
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
    const [want, got] = await both(pair(SolidClickOutside, ClickOutside), async (layer) => {
      const heard: string[] = []
      const m = await layer.mount(
        { props: { onOutside: (e: Event) => heard.push((e.target as Element).tagName) }, children: "In" },
        ["enabled"],
      )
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
  const buttons = (layer: Layer) => {
    const html = '<button id="one">1</button><button id="two">2</button><button hidden>3</button>'
    if (layer.name === "svelte") return createRawSnippet(() => ({ render: () => `<div>${html}</div>` }))
    return () => Object.assign(document.createElement("div"), { innerHTML: html })
  }

  it.each<Props>([{}, { trapped: false }, { autofocus: false, restoreFocus: false }])(
    "takes focus in, keeps Tab inside and hands it back, as its Solid twin does, %o",
    async (p) => {
      const outside = document.createElement("button")
      outside.id = "outside"
      document.body.append(outside)
      try {
        const [want, got] = await both(pair(SolidFocusScope, FocusScope), async (layer) => {
          outside.focus()
          const m = await layer.mount({ props: { ...p, children: buttons(layer) } })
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
    const [want, got] = await both(pair(SolidToolbar, Toolbar), async (layer) => {
      const m = await layer.mount({ props: { label: "Tools", children: slot(layer, "") } })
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
      const [want, got] = await both(pair(SolidSwipeArea, SwipeArea), async (layer) => {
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
    const [want, got] = await both(scopedPair(SolidClipboard), async (layer) => {
      const copied: string[] = []
      const m = await layer.mount({
        props: { value: "npm i", onCopied: (v: string) => copied.push(v), ...scoped(layer, Clipboard, ["copied"]) },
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
    expect(writes).toEqual(["npm i", "npm i"])
  })
})

describe("CopyableText", () => {
  it.each<Props>([{ value: "a" }, { value: "b", label: "Copy id", size: 12, class: "x" }])(
    "renders, copies and flips as its Solid twin does, %o",
    async (p) => {
      vi.useFakeTimers()
      vi.stubGlobal("navigator", { clipboard: { writeText: async () => {} } })
      const [want, got] = await both(scopedPair(SolidCopyableText), async (layer) => {
        const m = await layer.mount({ props: { ...p, ...scoped(layer, CopyableText, ["copied"]) } })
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
    const [want, got] = await both(pair(SolidMeasure, Measure), async (layer) => {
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
      const [want, got] = await both(scopedPair(SolidContainer), async (layer) => {
        const w = world()
        const report = sizes()
        try {
          const m = await layer.mount({
            props: { ...p, ...scoped(layer, Container, ["size", "index", "matches", "width", "height"]) },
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
async function rails(layer: Layer, props: Props, next: Props, keys: string[]) {
  const w = world()
  vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(40)
  try {
    const m = await layer.mount({ props, children: "Panel" }, keys)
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
    const [want, got] = await both(pair(SolidCollapsible, Collapsible), (layer) =>
      rails(layer, { title: "More" }, { modelValue: true, color: "amber" }, ["title", "modelValue", "color"]),
    )
    expect(got).toBe(want)
    expect(got).toMatch(/^300x150:none\n1x20:/)
    expect(got).toContain('aria-expanded="true"')
  })

  it("asks to toggle on a press", async () => {
    const [want, got] = await both(pair(SolidCollapsible, Collapsible), async (layer) => {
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
    const [want, got] = await both(pair(SolidAccordion, Accordion), (layer) =>
      rails(
        layer,
        { items, modelValue: "a", slots: { a: slot(layer, "A"), b: slot(layer, "B") } },
        { modelValue: ["a", "b"], type: "multiple", color: "red" },
        ["items", "modelValue", "slots", "type", "color"],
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
    const [want, got] = await both(pair(SolidAccordion, Accordion), async (layer) => {
      const asked: unknown[] = []
      const m = await layer.mount({ props: { items, ...p, onUpdateModelValue: (v: unknown) => asked.push(v) } })
      for (const b of m.container.querySelectorAll("button")) fireEvent.click(b)
      return JSON.stringify(asked)
    })
    expect(got).toBe(want)
    expect(got).not.toBe("[]")
  })
})
