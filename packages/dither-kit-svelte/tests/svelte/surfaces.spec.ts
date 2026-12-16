// The surfaces family against its Solid twins: mounted on the same props in
// a browser of their own (observers that report when told, frames stepped
// at the same stamps, a canvas that records what it was handed), each layer
// must render the same markup and upload the same bytes, step for step:
// live frames, a prop changed after mount, a printer's screen, a directed
// moment, and what a pointer or a key does.
import { createComponent, createRenderEffect, mergeProps, type Component as SolidComponent, type JSX } from "solid-js"
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest"
import { release, seek } from "@dither-ui/kit/engine/clock.ts"
import type { Keyframe } from "@dither-ui/kit/engine/keyframes.ts"
import type { ScreenKind } from "@dither-ui/kit/engine/pixel.ts"
import { world } from "@dither-ui/kit/testing/world.ts"
import type { LayerSlot } from "@dither-ui/kit/solid/DitherLayer.tsx"
import SolidAvatar from "@dither-ui/kit/solid/DitherAvatar.tsx"
import SolidBracket from "@dither-ui/kit/solid/DitherBracket.tsx"
import SolidCanvas from "@dither-ui/kit/solid/DitherCanvas.tsx"
import SolidConsole from "@dither-ui/kit/solid/DitherConsole.tsx"
import SolidGauge from "@dither-ui/kit/solid/DitherGauge.tsx"
import SolidGradient from "@dither-ui/kit/solid/DitherGradient.tsx"
import SolidInfiniteCanvas from "@dither-ui/kit/solid/DitherInfiniteCanvas.tsx"
import SolidLayer from "@dither-ui/kit/solid/DitherLayer.tsx"
import SolidMeter from "@dither-ui/kit/solid/DitherMeter.tsx"
import SolidProgress from "@dither-ui/kit/solid/DitherProgress.tsx"
import SolidReveal from "@dither-ui/kit/solid/DitherReveal.tsx"
import SolidSchedule from "@dither-ui/kit/solid/DitherSchedule.tsx"
import SolidScope from "@dither-ui/kit/solid/DitherScope.tsx"
import SolidSeparator from "@dither-ui/kit/solid/DitherSeparator.tsx"
import SolidSkeleton from "@dither-ui/kit/solid/DitherSkeleton.tsx"
import SolidSpinner from "@dither-ui/kit/solid/DitherSpinner.tsx"
import SolidStage from "@dither-ui/kit/solid/DitherStage.tsx"
import SolidStepper from "@dither-ui/kit/solid/DitherStepper.tsx"
import SolidTabPanel from "@dither-ui/kit/solid/DitherTabPanel.tsx"
import SolidTabs from "@dither-ui/kit/solid/DitherTabs.tsx"
import SolidTimeline from "@dither-ui/kit/solid/DitherTimeline.tsx"
import SolidScrollProgress from "@dither-ui/kit/solid/ScrollProgress.tsx"
import Avatar from "../../src/surfaces/DitherAvatar.svelte"
import Bracket from "../../src/surfaces/DitherBracket.svelte"
import Canvas from "../../src/surfaces/DitherCanvas.svelte"
import Console from "../../src/surfaces/DitherConsole.svelte"
import Gauge from "../../src/surfaces/DitherGauge.svelte"
import Gradient from "../../src/surfaces/DitherGradient.svelte"
import InfiniteCanvas from "../../src/surfaces/DitherInfiniteCanvas.svelte"
import Meter from "../../src/surfaces/DitherMeter.svelte"
import Progress from "../../src/surfaces/DitherProgress.svelte"
import Reveal from "../../src/surfaces/DitherReveal.svelte"
import Scope from "../../src/surfaces/DitherScope.svelte"
import Separator from "../../src/surfaces/DitherSeparator.svelte"
import Skeleton from "../../src/surfaces/DitherSkeleton.svelte"
import Spinner from "../../src/surfaces/DitherSpinner.svelte"
import Stepper from "../../src/surfaces/DitherStepper.svelte"
import Timeline from "../../src/surfaces/DitherTimeline.svelte"
import ScrollProgress from "../../src/surfaces/ScrollProgress.svelte"
import { both, digest, layers, markup, type Layer, type Props } from "../support/parity"
import SurfacesConsole from "./SurfacesConsole.svelte"
import SurfacesSchedule from "./SurfacesSchedule.svelte"
import SurfacesStage from "./SurfacesStage.svelte"
import SurfacesTabs from "./SurfacesTabs.svelte"

const pair = (solid: unknown, svelte: unknown) => layers(solid as never, svelte as never)

/** One step of a scenario: props set, something done to the page, or a frame
 * run at `at` ms (the same stamp in either layer's browser). */
type Step = { at?: number; set?: Props; act?: (root: HTMLElement) => void; seek?: number | null }
type Case = { name: string; props?: Props; children?: string; screen?: ScreenKind; steps?: Step[] }

/** What the page holds: its markup (generated ids as one) and every canvas's
 * size and last upload. */
function snapshot(root: HTMLElement, shown: (c: HTMLCanvasElement) => { data: Uint8ClampedArray | undefined }): string {
  const html = markup(root).replace(/dk-tabs-.+?-(tab|panel)-/g, "dk-tabs-ID-$1-")
  const canvases = [...root.querySelectorAll("canvas")].map((c) => `${c.width}x${c.height}:${digest(shown(c).data)}`)
  return `${html}\n${canvases.join(" ")}`
}

const settle = async () => {
  for (let i = 0; i < 3; i++) await new Promise((r) => setTimeout(r, 0))
}

/** Plays a scenario in one layer, returning what the page held after the
 * mount and after each step. */
async function play(layer: Layer, c: Case): Promise<string[]> {
  const w = world()
  let now = 1000
  vi.spyOn(performance, "now").mockImplementation(() => now)
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 0, 100, 50))
  // The stamp this browser's frames carry at 0, so frames run at the same
  // absolute stamps in both layers.
  let base = 0
  requestAnimationFrame((t) => (base = t))
  await w.frame(0)
  try {
    const steps = c.steps ?? []
    const keys = [...new Set([...Object.keys(c.props ?? {}), ...steps.flatMap((s) => Object.keys(s.set ?? {}))])]
    const mounted = await layer.mount({ props: c.props, children: c.children, screen: c.screen }, keys)
    await settle()
    w.show()
    await settle()
    const out = [snapshot(mounted.container, w.shown)]
    for (const step of steps) {
      if (step.set) await mounted.set(step.set)
      if (step.act) step.act(mounted.container)
      if (step.seek !== undefined) step.seek === null ? release() : seek(step.seek)
      await settle()
      if (step.at !== undefined) {
        now = step.at
        await w.frame(step.at - base)
        await settle()
      }
      out.push(snapshot(mounted.container, w.shown))
    }
    return out
  } finally {
    release()
    w.restore()
    vi.restoreAllMocks()
  }
}

/** Each case in both layers: the same pages, step for step. */
function parity(solid: unknown, svelte: unknown, cases: Case[], check?: (page: string, c: Case) => void) {
  it.each(cases)("$name", async (c) => {
    const [want, got] = await both(pair(solid, svelte), (layer) => play(layer, c))
    expect(got).toEqual(want)
    check?.(want.join("\n"), c)
  })
}

/** Some canvas was handed bytes. */
const painted = (page: string) => expect(page).toMatch(/\d+x\d+:\d+\//)

// jsdom scrolls nothing: a console following its output asks all the same.
beforeAll(() => {
  Element.prototype.scrollTo ??= () => {}
})

afterEach(() => {
  release()
  vi.restoreAllMocks()
})

const FRAMES: Step[] = [{ at: 1100 }, { at: 1200 }, { at: 1350 }, { at: 1900 }]

describe("DitherCanvas", () => {
  parity(
    SolidCanvas,
    Canvas,
    [
      { name: "dots", children: "Board" },
      { name: "grid", props: { pattern: "grid", cell: 8 }, children: "Board" },
      { name: "plain", props: { pattern: "plain", class: "h-40" }, children: "Board" },
      { name: "a new pitch", props: { cell: 16 }, children: "Board", steps: [{ set: { cell: 24, pattern: "grid" } }] },
    ],
    (page) => expect(page).toContain("<span>Board</span>"),
  )
})

describe("DitherSeparator", () => {
  parity(
    SolidSeparator,
    Separator,
    [
      { name: "horizontal", steps: [{ at: 1100 }] },
      { name: "vertical", props: { orientation: "vertical", class: "mx-2" }, steps: [{ at: 1100 }] },
      {
        name: "turned",
        props: { orientation: "horizontal" },
        steps: [{ at: 1100 }, { set: { orientation: "vertical" } }],
      },
    ],
    painted,
  )
})

describe("DitherStepper", () => {
  const steps = [{ label: "Cart" }, { label: "Ship", hint: "2 days" }, { label: "Pay" }, { label: "Done" }]
  parity(
    SolidStepper,
    Stepper,
    [
      ...[0, 1, 3].map((current): Case => ({
        name: `at step ${current}`,
        props: { steps, current },
        steps: [{ at: 1100 }],
      })),
      { name: "moved on", props: { steps, current: 1 }, steps: [{ at: 1100 }, { set: { current: 2 } }] },
    ],
    (page) => {
      painted(page)
      expect(page).toContain('aria-current="step"')
    },
  )
})

describe("DitherMeter", () => {
  parity(
    SolidMeter,
    Meter,
    [
      { name: "low", props: { value: 20 }, steps: [{ at: 1100 }] },
      { name: "high", props: { value: 95, class: "h-2" }, steps: [{ at: 1100 }] },
      { name: "its own range", props: { value: 3, min: 0, max: 4, low: 0.3, high: 0.9 }, steps: [{ at: 1100 }] },
      {
        name: "a new reading",
        props: { value: 20 },
        steps: [{ at: 1100 }, { set: { value: 70 } }, { set: { high: 0.6 } }],
      },
    ],
    painted,
  )
})

describe("DitherTimeline", () => {
  const items = [
    { title: "Shipped", time: "09:12", body: "The kit went out.", color: "green" },
    { title: "Reviewed", time: "10:40" },
    { title: "Merged", body: "One line." },
  ]
  parity(
    SolidTimeline,
    Timeline,
    [
      { name: "items", props: { items } },
      { name: "large dots", props: { items, dotSize: 20, class: "gap-1" } },
      { name: "a new run", props: { items }, steps: [{ set: { items: items.slice(1), dotSize: 16 } }] },
    ],
    (page) => {
      painted(page)
      expect(page).toContain("The kit went out.")
    },
  )
})

describe("DitherSchedule", () => {
  // Handed on as `items`: testing-library reads an `events` prop as its own option.
  const SolidScheduled = (props: Props) =>
    createComponent(
      SolidSchedule as SolidComponent<Props>,
      mergeProps(props, {
        get events() {
          return props.items
        },
      }),
    )
  const events = [
    { start: 9, end: 10.5, label: "Standup", color: "green" },
    { start: 13.25, end: 14, label: "Review" },
    { start: 7, end: 9.5, label: "Early" },
  ]
  parity(
    SolidScheduled,
    SurfacesSchedule,
    [
      { name: "a day", props: { items: events } },
      { name: "a now line", props: { items: events, now: 11.5 } },
      { name: "its own window", props: { items: events, from: 9.5, to: 15, now: 20, class: "h-64" } },
      { name: "time moves on", props: { items: events, now: 9 }, steps: [{ set: { now: 12.75 } }] },
    ],
    (page) => expect(page).toContain("Standup"),
  )
})

describe("DitherBracket", () => {
  const rounds = [
    [
      { a: "Ada", b: "Bo", winner: "a" },
      { a: "Cy", b: "Di" },
    ],
    [{ a: "Ada", b: "?" }],
  ]
  parity(
    SolidBracket,
    Bracket,
    [
      { name: "read-only", props: { rounds } },
      { name: "interactive", props: { rounds, interactive: true, color: "blue" } },
      { name: "a round decided", props: { rounds, interactive: true }, steps: [{ set: { rounds: [rounds[0]] } }] },
    ],
    (page) => expect(page).toContain("winner"),
  )

  it("reports a pick from an open side, as its Solid twin does", async () => {
    const [want, got] = await both(pair(SolidBracket, Bracket), async (layer) => {
      const picks: unknown[] = []
      const m = await layer.mount({ props: { rounds, interactive: true, onPick: (...a: unknown[]) => picks.push(a) } })
      const buttons = m.container.querySelectorAll("button")
      for (const b of buttons) b.click()
      // a decided side is no button and reports nothing
      for (const d of m.container.querySelectorAll("div.w-full")) (d as HTMLElement).click()
      return { picks, buttons: buttons.length }
    })
    expect(got).toEqual(want)
    expect(want.picks).toEqual([
      [0, 1, "a"],
      [0, 1, "b"],
      [1, 0, "a"],
      [1, 0, "b"],
    ])
  })
})

describe("DitherConsole", () => {
  const lines = ["boot", { text: "ok", level: "success", at: "09:00" }, { text: "careful", level: "warn" }]
  parity(
    SolidConsole,
    Console,
    [
      { name: "empty", props: {} },
      { name: "lines", props: { lines, title: "build" } },
      { name: "no caret", props: { lines, caret: false, class: "h-40" } },
      {
        name: "output arrives",
        props: { lines },
        steps: [{ set: { lines: [...lines, { text: "x", level: "error" }] } }],
      },
    ],
    (page) => expect(page).toContain('role="log"'),
  )

  it("follows new output, and shows its actions, as its Solid twin does", async () => {
    const SolidWithActions = (props: Props) =>
      createComponent(
        SolidConsole,
        mergeProps(props, {
          get actions() {
            const b = document.createElement("button")
            b.type = "button"
            b.textContent = "Clear"
            return b
          },
        }),
      )
    const [want, got] = await both(pair(SolidWithActions, SurfacesConsole), async (layer) => {
      const scrolls = vi.spyOn(Element.prototype, "scrollTo")
      scrolls.mockClear()
      const m = await layer.mount({ props: { lines, follow: true } }, ["lines", "follow"])
      await m.set({ lines: [...lines, "more"] })
      await settle()
      await m.set({ follow: false, lines: [...lines, "more", "again"] })
      await settle()
      return { page: markup(m.container), scrolls: scrolls.mock.calls.length }
    })
    expect(got).toEqual(want)
    expect(want.scrolls).toBe(1)
    expect(want.page).toContain("Clear</button>")
  })
})

describe("DitherInfiniteCanvas", () => {
  const press = (type: string, x: number, y: number) =>
    new MouseEvent(type, { bubbles: true, cancelable: true, button: 0, clientX: x, clientY: y })
  parity(
    SolidInfiniteCanvas,
    InfiniteCanvas,
    [
      { name: "at rest", children: "World" },
      { name: "a grid", props: { pattern: "grid", cell: 10, label: "Board" }, children: "World" },
      {
        name: "zoomed from outside",
        props: { zoom: 1 },
        children: "World",
        steps: [{ set: { zoom: 9 } }, { set: { zoom: 0.5 } }],
      },
    ],
    (page) => expect(page).toContain("<span>World</span>"),
  )

  it("pans under a drag and zooms toward the wheel, as its Solid twin does", async () => {
    HTMLElement.prototype.setPointerCapture = () => {}
    try {
      const [want, got] = await both(pair(SolidInfiniteCanvas, InfiniteCanvas), async (layer) => {
        const zooms: number[] = []
        vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue(new DOMRect(10, 10, 200, 100))
        const m = await layer.mount({ props: { onUpdateZoom: (z: number) => zooms.push(z) }, children: "World" })
        const surface = m.container.querySelector<HTMLElement>('[role="group"]')!
        const pages: string[] = []
        surface.dispatchEvent(press("pointerdown", 20, 20))
        await settle()
        pages.push(markup(m.container))
        surface.dispatchEvent(press("pointermove", 50, 35))
        surface.dispatchEvent(press("pointerup", 50, 35))
        surface.dispatchEvent(press("pointermove", 90, 90))
        await settle()
        pages.push(markup(m.container))
        surface.dispatchEvent(
          new WheelEvent("wheel", { bubbles: true, cancelable: true, deltaY: -200, clientX: 60, clientY: 40 }),
        )
        await settle()
        pages.push(markup(m.container))
        vi.restoreAllMocks()
        return { pages, zooms }
      })
      expect(got).toEqual(want)
      expect(want.pages[1]).toContain("translate(30px, 15px)")
      expect(want.zooms).toHaveLength(1)
    } finally {
      delete (HTMLElement.prototype as Partial<HTMLElement>).setPointerCapture
    }
  })
})

describe("DitherProgress", () => {
  parity(
    SolidProgress,
    Progress,
    [
      { name: "determinate", props: { value: 40, "aria-label": "Upload" }, steps: [{ at: 1100 }] },
      { name: "seeded", props: { value: 70, seed: 5 }, steps: [{ at: 1100 }] },
      { name: "indeterminate, frame for frame", props: { indeterminate: true, color: "green" }, steps: FRAMES },
      { name: "a new value", props: { value: 10 }, steps: [{ at: 1100 }, { set: { value: 85, color: "red" } }] },
      {
        name: "turned indeterminate",
        props: { value: 10 },
        steps: [{ at: 1100 }, { set: { indeterminate: true } }, { at: 1250 }, { at: 1400 }],
      },
      { name: "through a dot screen", props: { value: 60 }, screen: "dot", steps: [{ at: 1100 }] },
      {
        name: "directed",
        props: { indeterminate: true },
        steps: [{ at: 1100 }, { seek: 2400 }, { at: 1300 }, { seek: null }, { at: 1500 }],
      },
    ],
    painted,
  )
})

describe("ScrollProgress", () => {
  parity(
    SolidScrollProgress,
    ScrollProgress,
    [
      { name: "on the viewport", steps: [{ at: 1100 }] },
      {
        name: "read as the page scrolls",
        props: { edge: "bottom", color: "blue", class: "opacity-80" },
        steps: [
          { at: 1100 },
          {
            act: () => {
              const doc = document.documentElement
              Object.defineProperty(doc, "scrollHeight", { configurable: true, value: 2000 })
              Object.defineProperty(doc, "clientHeight", { configurable: true, value: 1000 })
              Object.defineProperty(doc, "scrollTop", { configurable: true, value: 250 })
              // the window is a Window here, as in a browser (jsdom's global is another's)
              vi.stubGlobal("Window", window.constructor)
              window.dispatchEvent(new Event("scroll"))
            },
          },
          { at: 1200 },
          { at: 1300 },
        ],
      },
    ],
    (page, c) => {
      painted(page)
      if (c.steps!.length > 1) expect(page).toContain('aria-valuenow="25"')
    },
  )
  afterEach(() => {
    const doc = document.documentElement as unknown as Record<string, unknown>
    delete doc.scrollHeight
    delete doc.clientHeight
    delete doc.scrollTop
  })
})

describe("DitherSkeleton", () => {
  parity(
    SolidSkeleton,
    Skeleton,
    [
      {
        name: "frame for frame",
        props: { class: "h-4" },
        steps: [{ at: 1100 }, { at: 1200 }, { at: 2400 }, { at: 3700 }],
      },
      { name: "seeded", props: { seed: 9 }, steps: [{ at: 1100 }, { at: 1900 }, { at: 3100 }] },
      { name: "through a dot screen", screen: "dot", steps: [{ at: 1100 }, { at: 2000 }] },
      {
        name: "directed",
        steps: [{ at: 1100 }, { seek: 700 }, { at: 1300 }, { seek: null }, { at: 1500 }, { at: 2500 }],
      },
    ],
    painted,
  )
})

describe("DitherSpinner", () => {
  parity(
    SolidSpinner,
    Spinner,
    [
      { name: "frame for frame", steps: FRAMES },
      { name: "seeded", props: { seed: 21, size: 32 }, steps: FRAMES },
      {
        name: "a new colour and size",
        props: { seed: 4 },
        steps: [{ at: 1100 }, { set: { color: "red", size: 28 } }, { at: 1200 }],
      },
      { name: "through a dot screen", props: { seed: 2 }, screen: "dot", steps: [{ at: 1100 }, { at: 1300 }] },
      {
        name: "directed",
        props: { seed: 8 },
        steps: [{ at: 1100 }, { seek: 333 }, { at: 1200 }, { seek: null }, { at: 1300 }],
      },
      {
        name: "static, an image",
        props: { renderMode: "static", seed: 3 },
        steps: [{ set: { color: "green" } }, { set: { renderMode: "live" } }, { at: 1100 }],
      },
      { name: "precompiled", props: { precompiled: "data:image/png;base64,AAAA" } },
    ],
    (page, c) => {
      expect(page).toContain('role="status"')
      if (c.props?.precompiled) expect(page).toContain('src="data:image/png;base64,AAAA"')
      else painted(page)
    },
  )
})

describe("DitherGauge", () => {
  parity(
    SolidGauge,
    Gauge,
    [
      { name: "a reading", props: { value: 42, label: "rpm" }, steps: [{ at: 1100 }] },
      {
        name: "no warning zone, few ticks",
        props: { value: 7.5, min: 0, max: 10, ticks: 4, warn: null, decimals: 1 },
        steps: [{ at: 1100 }],
      },
      {
        name: "many ticks",
        props: { value: 90, ticks: 14, color: "blue", warnColor: "red", seed: 3 },
        steps: [{ at: 1100 }],
      },
      {
        name: "the needle settles on a new value",
        props: { value: 10 },
        steps: [{ at: 1100 }, { set: { value: 80 } }, { at: 1200 }, { at: 1350 }, { at: 1500 }, { at: 1800 }],
      },
      { name: "through a dot screen", props: { value: 55 }, screen: "dot", steps: [{ at: 1100 }] },
      {
        name: "directed",
        props: { value: 10 },
        steps: [{ at: 1100 }, { set: { value: 60 } }, { at: 1200 }, { seek: 0 }, { at: 1300 }],
      },
    ],
    (page) => {
      painted(page)
      expect(page).toContain("<svg")
    },
  )
})

describe("DitherScope", () => {
  parity(
    SolidScope,
    Scope,
    [
      { name: "a drifting sine, frame for frame", steps: FRAMES },
      { name: "a square, labelled", props: { signal: "square", cycles: 3, label: "Clock", seed: 4 }, steps: FRAMES },
      {
        name: "samples",
        props: { signal: [0, 0.5, 1, 0.5, 0, -0.5, -1, -0.5, 0] },
        steps: [{ at: 1100 }, { at: 1300 }],
      },
      {
        name: "held",
        props: { signal: "saw", speed: 0 },
        steps: [{ at: 1100 }, { at: 1300 }, { set: { speed: 1 } }, { at: 1400 }, { at: 1500 }],
      },
      {
        name: "a new gain",
        props: { signal: "triangle" },
        steps: [{ at: 1100 }, { set: { gain: 0.3, afterglow: 0 } }, { at: 1150 }],
      },
      { name: "through a dot screen", screen: "dot", steps: [{ at: 1100 }] },
      { name: "directed", steps: [{ at: 1100 }, { seek: 1500 }, { at: 1200 }, { seek: null }, { at: 1300 }] },
    ],
    (page) => {
      painted(page)
      expect(page).toContain('role="img"')
    },
  )
})

describe("DitherAvatar", () => {
  parity(
    SolidAvatar,
    Avatar,
    [
      {
        name: "its entrance, frame for frame",
        props: { name: "Ada" },
        steps: [{ at: 1000 }, { at: 1150 }, { at: 1400 }, { at: 1700 }],
      },
      {
        name: "seeded, with its bloom",
        props: { name: "Bo", seed: 12, size: 48 },
        steps: [{ at: 1000 }, { at: 1700 }],
      },
      {
        name: "its own grid and colour",
        props: { name: "Cy", grid: 12, cellPx: 2, density: 0.2, offTier: 0.1, color: "orange", mirror: "vertical" },
        steps: [{ at: 1000 }, { at: 1700 }],
      },
      { name: "still, an image", props: { name: "Di", animate: false, bloom: "low" } },
      {
        name: "a new name replays",
        props: { name: "Ada" },
        steps: [{ at: 1000 }, { at: 1700 }, { set: { name: "Eve" } }, { at: 1800 }, { at: 2400 }],
      },
      { name: "through a dot screen", props: { name: "Fay" }, screen: "dot", steps: [{ at: 1000 }, { at: 1700 }] },
      { name: "directed", props: { name: "Gus" }, steps: [{ seek: 200 }, { at: 1100 }, { seek: 800 }] },
    ],
    (page, c) => {
      expect(page).toMatch(/avatar"/)
      if (c.props!.animate === false)
        expect(page).toContain('<img alt="" class="absolute inset-0 h-full w-full" src="data:image/png')
      else painted(page)
    },
  )
})

describe("DitherGradient", () => {
  parity(
    SolidGradient,
    Gradient,
    [
      { name: "live", props: { from: "green" } },
      { name: "seeded", props: { seed: 6 } },
      { name: "static", props: { renderMode: "static", from: "blue", to: "red", direction: "right" } },
      {
        name: "its own cell, opacity and caps",
        props: { cell: 2, opacity: 0.5, maxCols: 20, maxRows: 10, bloom: "high" },
      },
      { name: "a new ink", props: { from: "green" }, steps: [{ set: { from: "orange", direction: "down" } }] },
      { name: "through a dot screen", props: { from: "blue" }, screen: "dot" },
      {
        name: "precompiled, then printed",
        props: { precompiled: "data:image/png;base64,AAAA", bloom: "low" },
        steps: [{ set: { precompiled: undefined } }],
      },
    ],
    (page, c) => {
      expect(page).toContain('aria-hidden="true"')
      if (!c.props?.precompiled || c.steps) painted(page)
    },
  )
})

describe("DitherTabs", () => {
  const SolidTabsWithPanels = (props: Props) =>
    createComponent(
      SolidTabs as SolidComponent<Props>,
      mergeProps(props, {
        get children() {
          return (props.panels as string[]).map((p) =>
            createComponent(SolidTabPanel, {
              value: p,
              get children() {
                const s = document.createElement("span")
                s.textContent = p
                return s
              },
            }),
          ) as unknown as JSX.Element
        },
      }),
    )
  const tabs = ["one", { value: "two", label: "Two", badge: 3 }, { value: "off", disabled: true }, "four"]
  const panels = ["one", "two", "four"]
  /** Tabs laid out in a row, 40 by 20 each, as jsdom lays out nothing. */
  const laidOut = (c: Case): Case => ({
    ...c,
    steps: [
      {
        act: () => {
          vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(40)
          vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(20)
          vi.spyOn(HTMLElement.prototype, "offsetLeft", "get").mockImplementation(function (this: HTMLElement) {
            return [...(this.parentElement?.children ?? [])].indexOf(this) * 48
          })
        },
      },
      { at: 1100 },
      ...(c.steps ?? []),
    ],
  })
  parity(
    SolidTabsWithPanels,
    SurfacesTabs,
    (<Case[]>[
      { name: "underline", props: { tabs, panels, modelValue: "two" } },
      { name: "segmented", props: { tabs, panels, modelValue: "one", variant: "segmented" } },
      { name: "washed, seeded", props: { tabs, panels, modelValue: "four", variant: "washed", seed: 7 } },
      {
        name: "vertical",
        props: { tabs, panels, modelValue: "two", orientation: "vertical", color: "orange", class: "mt-2" },
      },
      { name: "a new selection", props: { tabs, panels, modelValue: "one" }, steps: [{ set: { modelValue: "four" } }] },
      { name: "through a dot screen", props: { tabs, panels, modelValue: "one", variant: "washed" }, screen: "dot" },
    ]).map(laidOut),
    (page, c) => {
      if (c.props!.variant !== "segmented") painted(page)
      expect(page).toContain('aria-controls="dk-tabs-ID-panel-two"')
    },
  )

  it("moves with the keys and the pointer, as its Solid twin does", async () => {
    const [want, got] = await both(pair(SolidTabsWithPanels, SurfacesTabs), async (layer) => {
      const picked: string[] = []
      const m = await layer.mount(
        { props: { tabs, panels, modelValue: "one", onUpdateModelValue: (v: string) => picked.push(v) } },
        ["tabs", "panels", "modelValue", "onUpdateModelValue"],
      )
      const list = m.container.querySelector<HTMLElement>('[role="tablist"]')!
      const focused: string[] = []
      for (const key of ["ArrowRight", "ArrowLeft", "End", "Home", "x"]) {
        list.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }))
        await settle()
        focused.push(document.activeElement?.textContent ?? "")
      }
      m.container.querySelectorAll<HTMLButtonElement>('[role="tab"]')[1]!.click()
      await m.set({ modelValue: "two" })
      await settle()
      return { picked, focused, page: markup(m.container).replace(/dk-tabs-.+?-(tab|panel)-/g, "dk-tabs-ID-$1-") }
    })
    expect(got).toEqual(want)
    expect(want.picked).toEqual(["two", "four", "four", "one", "two"])
    expect(want.page).toContain('style="display: none;"')
  })
})

describe("DitherStage and DitherLayer", () => {
  const keyframes: Keyframe[] = [
    { at: 0, x: "0cqw", opacity: 0 },
    { at: 1, x: "50px", opacity: 1, rotate: 90 },
  ]
  /** The Solid twin of `SurfacesStage.svelte`. */
  const SolidStaged = (props: Props) =>
    createComponent(
      SolidStage as SolidComponent<Props>,
      mergeProps(props, {
        children: (s: { time: number }) => {
          const time = document.createElement("span")
          createRenderEffect(() => (time.textContent = s.time.toFixed(2)))
          const layer = createComponent(SolidLayer, {
            keyframes,
            duration: 2,
            children: (l: LayerSlot) => {
              const b = document.createElement("b")
              createRenderEffect(() => (b.textContent = String(l.x)))
              return b
            },
          })
          return [time, layer] as unknown as JSX.Element
        },
      }),
    )
  parity(
    SolidStaged,
    SurfacesStage,
    [
      {
        name: "playing, frame for frame",
        props: { keyframes },
        steps: [{ at: 1100 }, { at: 1150 }, { at: 1250 }, { at: 1500 }],
      },
      {
        name: "looping, faster",
        props: { keyframes, duration: 0.5, speed: 2, as: "section", class: "h-40" },
        steps: FRAMES,
      },
      {
        name: "stop-motion",
        props: { keyframes, frameRate: 4 },
        steps: [{ at: 1100 }, { at: 1150 }, { at: 1250 }, { at: 1400 }],
      },
      {
        name: "paused, let go, restarted",
        props: { keyframes, paused: true },
        steps: [
          { at: 1100 },
          { set: { paused: false } },
          { at: 1150 },
          { at: 1250 },
          { set: { restartKey: 1 } },
          { at: 1300 },
          { at: 1350 },
        ],
      },
      {
        name: "directed",
        props: { keyframes },
        steps: [{ at: 1100 }, { seek: 1500 }, { at: 1200 }, { seek: null }, { at: 1300 }, { at: 1400 }],
      },
    ],
    (page) => {
      expect(page).toContain('data-stage="')
      expect(page).toContain('data-layer="')
    },
  )

  it("plays its clock: the moment moves on", async () => {
    const [, got] = await both(pair(SolidStaged, SurfacesStage), (layer) =>
      play(layer, { name: "", props: { keyframes }, steps: [{ at: 1100 }, { at: 1150 }, { at: 1180 }] }),
    )
    expect(got.at(-1)).toContain("<span>0.08</span>")
  })
})

describe("DitherReveal", () => {
  parity(
    SolidReveal,
    Reveal,
    [
      {
        name: "played on the clock, frame for frame",
        props: { duration: 0.4 },
        children: "Hello",
        steps: [{ at: 1100 }, { at: 1200 }, { at: 1350 }, { at: 1600 }],
      },
      {
        name: "a wipe, with a delay",
        props: { direction: "right", delay: 0.1, duration: 0.3, cell: 8, band: 4 },
        children: "Hello",
        steps: FRAMES,
      },
      {
        name: "manual progress",
        props: { progress: 0.4, seed: 3 },
        children: "Hello",
        steps: [{ set: { progress: 0.9 } }, { set: { progress: 1 } }],
      },
      {
        name: "reversed",
        props: { progress: 0.25, reverse: true, direction: "iris", "aria-hidden": true, "data-phase": "out" },
        children: "Hello",
      },
      {
        name: "replayed",
        props: { duration: 0.2 },
        children: "Hello",
        steps: [{ at: 1100 }, { at: 1400 }, { set: { restartKey: 2 } }, { at: 1450 }, { at: 1500 }],
      },
      {
        name: "directed",
        props: { duration: 1 },
        children: "Hello",
        steps: [{ at: 1100 }, { seek: 500 }, { at: 1200 }],
      },
    ],
    (page) => {
      expect(page).toContain("<span>Hello</span>")
      expect(page).toContain('data-reveal="playing"')
      expect(page).toContain("mask-image: url(")
    },
  )
})
