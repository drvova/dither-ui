// The chart family against its Solid twins: each kind composed from the
// same data, props and parts renders the same markup (the SVG print with
// its dithered cells, the marks, the chrome, the DOM legend and tooltip), a
// prop changed after mount changes both alike, and the pointer and the
// keyboard (a series' value under the pointer, a legend key spotlighting
// its series, a pressed key selecting it, a sparkline stepped by its keys)
// leave both alike. Generated ids are named in order of appearance.
import { fireEvent } from "@testing-library/svelte"
import { createComponent, type Component as SolidComponent, type JSX } from "solid-js"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import SolidActiveDot from "@dither-ui/kit/solid/ActiveDot.tsx"
import SolidArea from "@dither-ui/kit/solid/Area.tsx"
import { AreaChart, LineChart } from "@dither-ui/kit/solid/area-chart.ts"
import SolidBar from "@dither-ui/kit/solid/Bar.tsx"
import { BarChart } from "@dither-ui/kit/solid/bar-chart.ts"
import SolidDot from "@dither-ui/kit/solid/Dot.tsx"
import SolidGrid from "@dither-ui/kit/solid/Grid.tsx"
import SolidLegend from "@dither-ui/kit/solid/Legend.tsx"
import SolidLine from "@dither-ui/kit/solid/Line.tsx"
import SolidPie from "@dither-ui/kit/solid/Pie.tsx"
import { PieChart } from "@dither-ui/kit/solid/pie-chart.ts"
import SolidRadar from "@dither-ui/kit/solid/Radar.tsx"
import { RadarChart } from "@dither-ui/kit/solid/radar-chart.ts"
import SolidRadarFrame from "@dither-ui/kit/solid/RadarFrame.tsx"
import SolidSparkline from "@dither-ui/kit/solid/Sparkline.tsx"
import SolidTooltip from "@dither-ui/kit/solid/Tooltip.tsx"
import SolidXAxis from "@dither-ui/kit/solid/XAxis.tsx"
import SolidYAxis from "@dither-ui/kit/solid/YAxis.tsx"
import { both, layers, markup, type Layer, type Mounted, type Props } from "../support/parity"
import ChartsCase from "./ChartsCase.svelte"

type Any = SolidComponent<Props>

/** A chart as both layers compose it (`ChartsCase.svelte` and `SolidCase`):
 * a root, the props it is given and its parts, each a part's name, its
 * props and its own parts. */
type Part = { is: keyof typeof PARTS; props?: Props; parts?: Part[] }
type CaseProps = { root: keyof typeof ROOTS; given: Props; parts: Part[] }

const ROOTS = {
  AreaChart: AreaChart as Any,
  LineChart: LineChart as Any,
  BarChart: BarChart as Any,
  PieChart: PieChart as Any,
  RadarChart: RadarChart as Any,
  Sparkline: SolidSparkline as Any,
}
const PARTS = {
  ActiveDot: SolidActiveDot as Any,
  Area: SolidArea as Any,
  Bar: SolidBar as Any,
  Dot: SolidDot as Any,
  Grid: SolidGrid as Any,
  Legend: SolidLegend as Any,
  Line: SolidLine as Any,
  Pie: SolidPie as Any,
  Radar: SolidRadar as Any,
  RadarFrame: SolidRadarFrame as Any,
  Tooltip: SolidTooltip as Any,
  XAxis: SolidXAxis as Any,
  YAxis: SolidYAxis as Any,
}

/** Every prop a case may set on its root after mount: a getter each, so
 * the Solid root hears each one on its own, as its compiler hands them on. */
const ROOT_KEYS = [
  "data",
  "config",
  "stackType",
  "markerIndex",
  "interactive",
  "animate",
  "seed",
  "bloom",
  "innerRadius",
  "rings",
  "variant",
  "color",
  "replayToken",
]

/** The same description composed in Solid. */
function SolidCase(p: CaseProps): JSX.Element {
  const compose = (list: Part[]): JSX.Element[] =>
    list.map((part) => {
      const props: Props = { ...part.props }
      const kids = part.parts
      if (kids) Object.defineProperty(props, "children", { enumerable: true, get: () => compose(kids) })
      return createComponent(PARTS[part.is], props) as JSX.Element
    })
  const props: Props = {}
  for (const key of new Set([...Object.keys(p.given), ...ROOT_KEYS]))
    Object.defineProperty(props, key, { enumerable: true, get: () => p.given[key] })
  if (p.parts.length) Object.defineProperty(props, "children", { enumerable: true, get: () => compose(p.parts) })
  return createComponent(ROOTS[p.root], props) as JSX.Element
}

const pair = layers(SolidCase as unknown as Any, ChartsCase as never)

/** Markup with the generated ids named by their order of appearance. */
function normalised(el: Element): string {
  let html = markup(el)
  const ids = [...new Set([...html.matchAll(/ id="([^"]+?)(?:-print|-bloom)?"/g)].map((m) => m[1]))]
  ids.forEach((id, n) => {
    const escaped = id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    html = html.replace(new RegExp(`(id="|#)${escaped}(?=["\\-)])`, "g"), `$1id${n}`)
  })
  return html
}

const rows = [
  { month: "Jan", sales: 10, costs: 4 },
  { month: "Feb", sales: 30, costs: 8 },
  { month: "Mar", sales: 20, costs: 6 },
  { month: "Apr", sales: 26, costs: 12 },
]
const config = { sales: { label: "Sales", color: "blue" }, costs: { label: "Costs", color: "grey" } }
const slices = [
  { name: "web", value: 60 },
  { name: "app", value: 30 },
  { name: "mail", value: 10 },
]
const sliceConfig = {
  web: { label: "Web", color: "blue" },
  app: { label: "App", color: "grey" },
  mail: { label: "Mail", color: "ember" },
}
const axes = [
  { axis: "speed", now: 3, then: 1 },
  { axis: "reach", now: 2, then: 4 },
  { axis: "depth", now: 5, then: 2 },
  { axis: "grip", now: 4, then: 3 },
]
const radarConfig = { now: { label: "Now", color: "blue" }, then: { label: "Then", color: "grey" } }

const area = (props: Props = {}, parts: Part[] = []): CaseProps => ({
  root: "AreaChart",
  given: { data: rows, config, animate: false, ...props },
  parts: [
    { is: "Grid" },
    { is: "XAxis", props: { dataKey: "month" } },
    { is: "YAxis" },
    { is: "Area", props: { dataKey: "sales" }, parts: [{ is: "Dot" }, { is: "ActiveDot" }] },
    { is: "Area", props: { dataKey: "costs", variant: "dotted" } },
    ...parts,
  ],
})
const line = (props: Props = {}): CaseProps => ({
  root: "LineChart",
  given: { data: rows, config, animate: false, ...props },
  parts: [
    { is: "Grid", props: { vertical: true, horizontal: false } },
    {
      is: "Line",
      props: { dataKey: "sales", strokeVariant: "dashed" },
      parts: [{ is: "Dot", props: { variant: "filled" } }],
    },
    { is: "Line", props: { dataKey: "costs", isClickable: true } },
    { is: "Legend", props: { align: "left" } },
  ],
})
const bar = (props: Props = {}, parts: Part[] = []): CaseProps => ({
  root: "BarChart",
  given: { data: rows, config, animate: false, ...props },
  parts: [
    { is: "XAxis", props: { dataKey: "month" } },
    { is: "Bar", props: { dataKey: "sales", isClickable: true } },
    { is: "Bar", props: { dataKey: "costs", variant: "hatched" } },
    ...parts,
  ],
})
const pie = (props: Props = {}, parts: Part[] = []): CaseProps => ({
  root: "PieChart",
  given: { data: slices, config: sliceConfig, dataKey: "value", nameKey: "name", animate: false, ...props },
  parts: [{ is: "Pie" }, ...parts],
})
const radar = (props: Props = {}, parts: Part[] = []): CaseProps => ({
  root: "RadarChart",
  given: { data: axes, config: radarConfig, nameKey: "axis", animate: false, ...props },
  parts: [
    { is: "Radar", props: { dataKey: "now" } },
    { is: "Radar", props: { dataKey: "then", variant: "dotted" } },
    ...parts,
  ],
})
const sparkline = (props: Props = {}): CaseProps => ({
  root: "Sparkline",
  given: { data: [1, 3, 2, 5, 4], color: "blue", ...props },
  parts: [],
})

let shows: (() => void)[] = []
beforeEach(() => {
  shows = []
  // jsdom has no layout: an observer that reports a 300x200 box lets a
  // chart measure itself and render its parts.
  vi.stubGlobal(
    "ResizeObserver",
    class {
      constructor(private cb: ResizeObserverCallback) {}
      observe(target: Element) {
        this.cb([{ target, contentRect: { width: 300, height: 200 } } as ResizeObserverEntry], this as never)
      }
      unobserve() {}
      disconnect() {}
    },
  )
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(private cb: IntersectionObserverCallback) {}
      observe(target: Element) {
        shows.push(() =>
          this.cb(
            [{ isIntersecting: true, target, boundingClientRect: new DOMRect() } as IntersectionObserverEntry],
            this as never,
          ),
        )
      }
      unobserve() {}
      disconnect() {}
    },
  )
})
afterEach(() => vi.unstubAllGlobals())

/** Long enough for the frames, timers and transitions a step starts. */
const settle = () => new Promise((r) => setTimeout(r, 40))

async function mount(layer: Layer, c: CaseProps): Promise<Mounted> {
  const m = await layer.mount({ props: c as unknown as Props }, ["root", "given", "parts"])
  for (const show of shows) show()
  await settle()
  return m
}

/** Both layers through the same steps, the markup each left. */
const run = (c: CaseProps, steps: (m: Mounted, root: HTMLElement) => Promise<void> = async () => {}) =>
  both(pair, async (layer) => {
    const m = await mount(layer, c)
    await steps(m, m.container.firstElementChild as HTMLElement)
    await settle()
    return normalised(m.container)
  })

/** The print's inked cells: its paths or its cell images. */
const inks = (html: string) =>
  html.match(/<g class="dk-chart-fill"><svg class="dk-chart-print"[^>]*><g><(path|image) /g)?.length ?? 0

describe("every chart kind renders as its Solid twin", () => {
  const cases: [string, CaseProps][] = [
    ["area: grid, axes, two series, dots", area()],
    ["area: stacked, seeded, a bloom", area({ stackType: "stacked", seed: 7, bloom: "high" })],
    ["area: animated with its entrance timing", area({ animate: true, animationDuration: 400, easing: "glide" })],
    ["area: a marked index", area({ markerIndex: 2 })],
    ["area: still marks, no sparkles, no crosshair", area({ interactive: false, sparkles: false, crosshair: false })],
    ["line: vertical grid, a dashed series, a clickable one, a legend", line()],
    ["bar: grouped", bar()],
    ["bar: stacked, seeded", bar({ stackType: "stacked", seed: 3 })],
    ["bar: precompiled", bar({ precompiled: "data:image/png;base64,AAAA" })],
    ["pie", pie()],
    ["pie: a donut, seeded, a legend", pie({ innerRadius: 0.5, seed: 11 }, [{ is: "Legend" }])],
    ["radar", radar()],
    ["radar: three rings, a frame of its own", radar({ rings: 3 }, [{ is: "RadarFrame" }])],
    ["sparkline", sparkline()],
    ["sparkline: interactive, a marker", sparkline({ interactive: true, markerIndex: 1, label: "Load" })],
  ]
  it.each(cases)("%s", async (_, c) => {
    const [want, got] = await run(c)
    expect(got).toBe(want)
    expect(got).toContain('class="dk-chart ')
    if (c.given.precompiled)
      expect(got).toContain(`<image aria-hidden="true" height="168" href="${c.given.precompiled}"`)
    else expect(inks(got)).toBeGreaterThan(0)
  })
})

describe("a prop changed after mount", () => {
  const changes: [string, CaseProps, Props][] = [
    ["area: new data", area(), { data: [...rows, { month: "May", sales: 40, costs: 2 }] }],
    ["area: stacked, then a marked index", area(), { stackType: "percent", markerIndex: 1 }],
    ["bar: a new config", bar(), { config: { sales: { label: "Revenue", color: "ember" }, costs: config.costs } }],
    ["pie: a donut", pie(), { innerRadius: 0.4 }],
    ["radar: more rings", radar(), { rings: 6 }],
    ["sparkline: a new colour and variant", sparkline(), { color: "ember", variant: "dotted" }],
  ]
  it.each(changes)("%s", async (_, c, next) => {
    const [[before, after], [sBefore, sAfter]] = await both(pair, async (layer) => {
      const m = await mount(layer, c)
      const first = normalised(m.container)
      await m.set({ given: { ...c.given, ...next } })
      await settle()
      return [first, normalised(m.container)]
    })
    expect(sBefore).toBe(before)
    expect(sAfter).toBe(after)
    expect(after).not.toBe(before)
  })
})

describe("a replayed entrance", () => {
  it.each<[string, CaseProps]>([
    ["area", area({ animate: true }, [{ is: "Legend" }])],
    ["radar", radar({ animate: true }, [{ is: "Legend" }])],
  ])("%s: a new replay token makes the chart's svg afresh, its parts in their layers", async (_, c) => {
    const [[before, after, fresh], [sBefore, sAfter, sFresh]] = await both(pair, async (layer) => {
      const m = await mount(layer, c)
      const svg = m.container.querySelector("svg.dk-chart")
      const first = normalised(m.container)
      await m.set({ given: { ...c.given, replayToken: 1 } })
      await settle()
      return [first, normalised(m.container), m.container.querySelector("svg.dk-chart") !== svg]
    })
    expect(sBefore).toBe(before)
    expect(sAfter).toBe(after)
    expect([fresh, sFresh]).toEqual([true, true])
    expect(after).toBe(before)
  })
})

describe("a chart under a DitherScreen", () => {
  it.each<[string, CaseProps]>([
    ["area", area()],
    ["bar", bar()],
    ["pie", pie()],
    ["radar", radar()],
  ])("%s prints through the screen as its Solid twin does", async (_, c) => {
    const [want, got] = await both(pair, async (layer) => {
      const m = await layer.mount({ props: c as unknown as Props, screen: "line" }, ["root", "given", "parts"])
      for (const show of shows) show()
      await settle()
      return normalised(m.container)
    })
    expect(got).toBe(want)
    const [plain] = await run(c)
    expect(got).not.toBe(plain)
  })
})

describe("the pointer and the keyboard", () => {
  it("area: the tooltip and the active dot at the index under the pointer, and gone after it leaves", async () => {
    const c = area({}, [{ is: "Tooltip", props: { labelKey: "month" } }, { is: "Legend" }])
    const [[over, left], [sOver, sLeft]] = await both(pair, async (layer) => {
      const m = await mount(layer, c)
      const root = m.container.firstElementChild as HTMLElement
      await fireEvent.pointerEnter(root)
      await fireEvent.pointerMove(root, { clientX: 36 + 84 })
      await settle()
      const shown = normalised(m.container)
      await fireEvent.pointerLeave(root)
      await settle()
      return [shown, normalised(m.container)]
    })
    expect(sOver).toBe(over)
    expect(sLeft).toBe(left)
    expect(over).toContain("dk-tooltip-card")
    expect(over).toContain(">Feb<")
    // the active dot's halo, at the hovered point
    expect(over).toContain('r="6"')
    expect(left).not.toContain("dk-tooltip-card")
  })

  it("line: a legend key under the pointer spotlights its series, the others dim", async () => {
    const [want, got] = await run(line(), async (_, root) => {
      const key = [...root.querySelectorAll("span")].find((s) => s.textContent === "Costs")!
      await fireEvent.pointerEnter(key)
    })
    expect(got).toBe(want)
    expect(got).toContain("opacity-40")
  })

  it("area: a pressed legend key selects its series and a second press clears it", async () => {
    const c = area({}, [{ is: "Legend", props: { isClickable: true, align: "center" } }])
    const [[picked, cleared], [sPicked, sCleared]] = await both(pair, async (layer) => {
      const m = await mount(layer, c)
      const key = () => [...m.container.querySelectorAll("button")].find((b) => b.textContent === "Sales")!
      await fireEvent.click(key())
      await settle()
      const first = normalised(m.container)
      await fireEvent.click(key())
      await settle()
      return [first, normalised(m.container)]
    })
    expect(sPicked).toBe(picked)
    expect(sCleared).toBe(cleared)
    expect(picked).toContain("opacity-40")
    expect(cleared).not.toContain("opacity-40")
  })

  it("bar: the series pressed on its bars is selected", async () => {
    const [want, got] = await run(bar(), async (_, root) => {
      await fireEvent.click(root.querySelector('rect[style*="cursor"]')!)
    })
    expect(got).toBe(want)
  })

  it("pie: the slice under the pointer in the tooltip", async () => {
    const c = pie({}, [{ is: "Tooltip", props: { variant: "frosted-glass" } }])
    const [want, got] = await run(c, async (_, root) => {
      await fireEvent.pointerEnter(root)
      await fireEvent.pointerMove(root, { clientX: 14 + 136 + 40, clientY: 22 + 82 })
    })
    expect(got).toBe(want)
    expect(got).toContain(">Web<")
  })

  it("radar: the axis under the pointer, its frame lit, its values in the tooltip", async () => {
    const c = radar({}, [{ is: "Tooltip", props: { valueFormatter: (v: number) => `${v} pts` } }])
    const [want, got] = await run(c, async (_, root) => {
      await fireEvent.pointerEnter(root)
      await fireEvent.pointerMove(root, { clientX: 14 + 136, clientY: 22 + 2 })
    })
    expect(got).toBe(want)
    expect(got).toContain("stroke-foreground")
    expect(got).toContain(" pts<")
  })

  it("sparkline: the arrow keys step its marker and Escape clears it", async () => {
    const steps: [string, string, string][] = []
    const [want, got] = await both(pair, async (layer) => {
      const m = await mount(layer, sparkline({ interactive: true }))
      const root = m.container.firstElementChild as HTMLElement
      const seen: string[] = []
      for (const key of ["ArrowLeft", "ArrowLeft", "Home", "End", "Escape"]) {
        await fireEvent.keyDown(root, { key })
        await settle()
        seen.push(normalised(m.container))
      }
      return seen
    })
    for (let i = 0; i < want.length; i++) steps.push([String(i), got[i], want[i]])
    for (const [, g, w] of steps) expect(g).toBe(w)
    expect(want[0]).toContain('aria-valuenow="3"')
    expect(want[0]).toContain("data-marked")
    expect(want[4]).not.toContain("data-marked")
  })
})
