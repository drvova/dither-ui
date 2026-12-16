// The navigation family in the Svelte layer against its Solid twins: the
// sidebar (with its groups, items, sub-menus and the rail), the nav menu, the
// pagination, the preview rail and the video player render the same markup,
// paint the same bytes and call back the same as a reader drives them.
import { fireEvent } from "@testing-library/svelte"
import { createComponent, For, mergeProps, splitProps, type Component as SolidComponent, type JSX } from "solid-js"
import { flushSync, type Component } from "svelte"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { pageList, turnPage } from "@dither-ui/kit/engine/navigation.ts"
import { formatPlayerTime, nextRate, PLAYBACK_RATES } from "@dither-ui/kit/engine/player.ts"
import { world } from "@dither-ui/kit/testing/world.ts"
import SolidNavMenu from "@dither-ui/kit/solid/DitherNavMenu.tsx"
import SolidPagination from "@dither-ui/kit/solid/DitherPagination.tsx"
import SolidRail from "@dither-ui/kit/solid/DitherRail.tsx"
import SolidSidebar from "@dither-ui/kit/solid/DitherSidebar.tsx"
import SolidSidebarGroup from "@dither-ui/kit/solid/DitherSidebarGroup.tsx"
import SolidSidebarItem from "@dither-ui/kit/solid/DitherSidebarItem.tsx"
import SolidSidebarSub from "@dither-ui/kit/solid/DitherSidebarSub.tsx"
import SolidVideoPlayer from "@dither-ui/kit/solid/DitherVideoPlayer.tsx"
import SolidPreviewRail from "@dither-ui/kit/solid/PreviewRail.tsx"
import NavMenu from "../../src/navigation/DitherNavMenu.svelte"
import Pagination from "../../src/navigation/DitherPagination.svelte"
import VideoPlayer from "../../src/navigation/DitherVideoPlayer.svelte"
import { both, digest, layers, markup, type Mounted, type Props } from "../support/parity"
import NavigationPreviewRail from "./NavigationPreviewRail.svelte"
import NavigationSidebar from "./NavigationSidebar.svelte"

type Twin = [SolidComponent<Props>, Component<Props>]
const twin = (solid: unknown, svelte: unknown): Twin => [solid as never, svelte as never]

let w: ReturnType<typeof world>
beforeEach(() => {
  w = world()
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 0, 40, 200))
  Element.prototype.setPointerCapture = () => {}
  Element.prototype.hasPointerCapture = () => true
})
afterEach(() => {
  w.restore()
  vi.restoreAllMocks()
})

/** Lets both frameworks run what a change queued: microtasks, then Svelte's
 * effects. */
async function settle() {
  for (let i = 0; i < 6; i++) await Promise.resolve()
  flushSync()
  for (let i = 0; i < 6; i++) await Promise.resolve()
}

/** The ids each layer generates, read alike. */
const norm = (html: string) => html.replace(/dk-sidebar-sub-[^"\s]+/g, "dk-sidebar-sub-#")

/** What a layer shows: its markup and each canvas's last bytes. */
function seen(container: HTMLElement) {
  return {
    html: norm(markup(container)),
    paint: [...container.querySelectorAll("canvas")].map((c) => `${c.width}x${c.height}:${digest(w.shown(c).data)}`),
  }
}

type Act = (el: HTMLElement, m: Mounted, log: unknown[][]) => unknown

/** Mounts each layer with `props` (callbacks named in `spies` recorded),
 * runs a frame, then `act`, and returns what each showed and heard. */
async function drive([solid, svelte]: Twin, props: Props, spies: string[] = [], act?: Act, keys: string[] = []) {
  return both(layers(solid, svelte), async (layer) => {
    const log: unknown[][] = []
    const p = { ...props }
    for (const name of spies) p[name] = (...args: unknown[]) => log.push([name, ...args])
    const m = await layer.mount({ props: p }, [...new Set([...Object.keys(p), ...keys])])
    await settle()
    await w.frame(0)
    await settle()
    const steps: ReturnType<typeof seen>[] = [seen(m.container)]
    if (act) {
      await act(m.container, m, log)
      await settle()
      await w.frame(16)
      await settle()
      steps.push(seen(m.container))
    }
    return { steps, log }
  })
}

/** Both layers showed and heard the same, and showed something. */
async function same(t: Twin, props: Props, spies?: string[], act?: Act, keys?: string[]) {
  const [want, got] = await drive(t, props, spies, act, keys)
  expect(got).toEqual(want)
  expect(got.steps[0]!.html.length).toBeGreaterThan(20)
  return got
}

const text = (tag: string, s: string) => {
  const e = document.createElement(tag)
  e.textContent = s
  return e
}

type ItemSpec = { label: string; active?: boolean; badge?: string | number; color?: string; icon?: string }

/** The Solid twin of `NavigationSidebar.svelte`. */
const SolidNav = (p: Props) => {
  const [own, rest] = splitProps(p, ["rail", "items", "group", "sub", "head", "foot", "onPick", "onSub"])
  const item = (it: ItemSpec) =>
    createComponent(SolidSidebarItem, {
      label: it.label,
      active: it.active,
      badge: it.badge,
      color: it.color as never,
      icon: it.icon ? text("b", it.icon) : undefined,
      onSelect: () => (own.onPick as ((l: string) => void) | undefined)?.(it.label),
    })
  const body = () => {
    const sub = own.sub as { label: string; open: boolean } | undefined
    return [
      createComponent(SolidSidebarGroup, {
        get label() {
          return own.group as string | undefined
        },
        get children() {
          return createComponent(For, {
            get each() {
              return own.items as ItemSpec[]
            },
            children: item,
          })
        },
      }),
      sub
        ? createComponent(SolidSidebarSub, {
            get label() {
              return (own.sub as { label: string }).label
            },
            get modelValue() {
              return (own.sub as { open: boolean }).open
            },
            onUpdateModelValue: (open: boolean) => (own.onSub as ((o: boolean) => void) | undefined)?.(open),
            get children() {
              return createComponent(SolidSidebarItem, { label: "Nested" })
            },
          })
        : null,
    ] as unknown as JSX.Element
  }
  return createComponent(
    (own.rail ? SolidRail : SolidSidebar) as SolidComponent<Props>,
    mergeProps(rest, {
      get header() {
        return own.head ? text("span", own.head as string) : undefined
      },
      get footer() {
        return own.foot ? text("span", own.foot as string) : undefined
      },
      get children() {
        return body()
      },
    }),
  )
}

const sidebar = twin(SolidNav, NavigationSidebar)
const items: ItemSpec[] = [
  { label: "Home", active: true, icon: "H" },
  { label: "Inbox", badge: 3 },
  { label: "Drafts", badge: "new", color: "orange" },
]
const full = { items, group: "Main", sub: { label: "More", open: false }, head: "Brand", foot: "Me" }

describe("DitherSidebar and its items", () => {
  it.each(<[string, Props][]>[
    ["expanded", full],
    ["folded to the rail", { ...full, modelValue: true }],
    ["hidden", { ...full, collapse: "hide", modelValue: true }],
    ["no toggle", { ...full, collapse: "none" }],
    ["a permanent rail", { ...full, modelValue: true, toggle: false }],
    ["floating, on the right", { ...full, variant: "floating", side: "right", label: "Files" }],
    ["inset, compact", { ...full, variant: "inset", density: "compact", class: "mt-2" }],
    ["washed", { ...full, variant: "washed", washColor: "green" }],
    ["washed and hidden", { ...full, variant: "washed", collapse: "hide", modelValue: true }],
    ["the sub-menu open", { ...full, sub: { label: "More", open: true } }],
    ["no group label", { ...full, group: undefined }],
    ["the icon rail", { ...full, rail: true }],
    ["the icon rail, right", { ...full, rail: true, side: "right", label: "Apps" }],
  ])("%s", async (_, props) => {
    const got = await same(sidebar, props)
    // the active item's rail is painted
    expect(got.steps[0]!.paint.some((p) => p.includes("/"))).toBe(true)
  })

  it("names its landmarks, marks the active item and folds labels into titles", async () => {
    const [, got] = await drive(sidebar, { ...full, modelValue: true })
    const html = got.steps[0]!.html
    expect(html).toContain('aria-current="true"')
    expect(html).toContain('title="Inbox"')
    expect(html).toContain('aria-label="Expand sidebar"')
    expect(html).toContain('aria-expanded="false"')
    expect(html).not.toContain(">Inbox<")
  })

  it("toggles, selects and opens its sub-menu as its twin does", async () => {
    const got = await same(
      sidebar,
      full,
      ["onUpdateModelValue", "onPick", "onSub"],
      async (el, m) => {
        el.querySelector<HTMLButtonElement>('[aria-label="Collapse sidebar"]')!.click()
        await m.set({ modelValue: true })
        await settle()
        el.querySelector<HTMLButtonElement>('[aria-label="Expand sidebar"]')!.click()
        for (const b of el.querySelectorAll<HTMLButtonElement>("nav button[title]:not([aria-controls])")) b.click()
        await m.set({ modelValue: false })
        await settle()
        el.querySelector<HTMLButtonElement>("[aria-controls]")!.click()
        await m.set({ sub: { label: "More", open: true } })
      },
      ["modelValue"],
    )
    expect(got.log).toEqual([
      ["onUpdateModelValue", true],
      ["onUpdateModelValue", false],
      ["onPick", "Home"],
      ["onPick", "Inbox"],
      ["onPick", "Drafts"],
      ["onSub", true],
    ])
    expect(got.steps[1]!.html).toContain('aria-expanded="true"')
    expect(got.steps[1]!.html).not.toContain("inert")
  })

  it("repaints the rail of an item made active", async () => {
    const got = await same(sidebar, full, [], async (_, m) => {
      await m.set({ items: [{ label: "Home" }, { label: "Inbox", badge: 3, active: true, color: "green" }] })
    })
    expect(got.steps[1]!.html).toMatch(/aria-current="true"[^>]*>.*Inbox/)
    expect(got.steps[1]!.paint).toHaveLength(1)
    expect(got.steps[1]!.paint[0]).toContain("1x12:")
    expect(got.steps[1]!.paint[0]).not.toBe(got.steps[0]!.paint[0])
  })
})

describe("DitherNavMenu", () => {
  const navItems = [{ label: "One" }, { label: "Two", href: "/two" }, { label: "Three" }]
  beforeEach(() => {
    // Links laid out in a row, 40px wide and 16 apart, as jsdom lays out nothing.
    vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(40)
    vi.spyOn(HTMLElement.prototype, "offsetLeft", "get").mockImplementation(function (this: HTMLElement) {
      return this.parentElement ? [...this.parentElement.children].indexOf(this) * 56 : 0
    })
  })
  const nav = twin(SolidNavMenu, NavMenu)

  it.each(<[string, Props][]>[
    ["the first", { items: navItems, modelValue: "One" }],
    ["the second, orange", { items: navItems, modelValue: "Two", color: "orange", label: "Docs" }],
    ["none current", { items: navItems, modelValue: "Nope" }],
  ])("%s", async (_, props) => {
    await same(nav, props)
  })

  it("moves its underline to the link picked", async () => {
    const got = await same(nav, { items: navItems, modelValue: "One" }, ["onUpdateModelValue"], async (el, m) => {
      const links = el.querySelectorAll("a")
      const click = new MouseEvent("click", { bubbles: true, cancelable: true })
      links[2]!.dispatchEvent(click)
      expect(click.defaultPrevented).toBe(true)
      await m.set({ modelValue: "Three" })
    })
    expect(got.log).toEqual([["onUpdateModelValue", "Three"]])
    expect(got.steps[0]!.html).toContain("left: 0px; width: 40px")
    expect(got.steps[1]!.html).toContain("left: 112px; width: 40px")
    expect(got.steps[1]!.html).toMatch(/aria-current="page"[^>]*>Three/)
    expect(got.steps[1]!.paint[0]).toMatch(/^20x1:\d+\//)
  })
})

describe("DitherPagination", () => {
  const pages = twin(SolidPagination, Pagination)

  it("lists pages with ellipses, in the engine once", () => {
    expect(pageList(1, 5)).toEqual([1, 2, 3, 4, 5])
    expect(pageList(1, 20)).toEqual([1, 2, 3, 4, 5, "…", 20])
    expect(pageList(10, 20)).toEqual([1, "…", 9, 10, 11, "…", 20])
    expect(pageList(20, 20)).toEqual([1, "…", 16, 17, 18, 19, 20])
    expect(pageList(10, 20, 2)).toEqual([1, "…", 8, 9, 10, 11, 12, "…", 20])
    expect(turnPage(0, 1, 9)).toBeNull()
    expect(turnPage(12, 3, 9)).toBe(9)
    expect(turnPage(4, 3, 9)).toBe(4)
  })

  it.each(<[string, Props][]>[
    ["few pages", { page: 2, total: 4 }],
    ["the first of many", { page: 1, total: 20 }],
    ["the middle", { page: 10, total: 20, class: "mt-4" }],
    ["the last, two siblings", { page: 30, total: 30, siblings: 2 }],
    ["one page", { page: 1, total: 1 }],
  ])("%s", async (_, props) => {
    await same(pages, props)
  })

  it("turns the page as its twin does", async () => {
    const got = await same(pages, { page: 1, total: 20 }, ["onUpdatePage"], async (el, m) => {
      const click = (label: string) => el.querySelector<HTMLButtonElement>(`[aria-label="${label}"]`)!.click()
      click("Previous page")
      click("Page 1")
      click("Next page")
      click("Page 20")
      await m.set({ page: 20 })
      await settle()
      click("Next page")
      click("Previous page")
      click("Page 16")
    })
    expect(got.log).toEqual([
      ["onUpdatePage", 2],
      ["onUpdatePage", 20],
      ["onUpdatePage", 19],
      ["onUpdatePage", 16],
    ])
    expect(got.steps[0]!.html).toMatch(/disabled=""[^>]*>‹/)
    expect(got.steps[1]!.html).toMatch(/aria-current="page"[^>]*aria-label="Page 20"/)
  })
})

describe("PreviewRail", () => {
  const items = [
    { value: "a", label: "Alpha", hint: "first" },
    { value: "b", label: "Beta", color: "orange" },
    { value: "c", label: "Gamma" },
  ]
  beforeEach(() => {
    // Ticks 16 tall, 24 apart down the rail.
    vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(16)
    vi.spyOn(HTMLElement.prototype, "offsetTop", "get").mockImplementation(function (this: HTMLElement) {
      return this.parentElement ? [...this.parentElement.querySelectorAll("button")].indexOf(this as never) * 24 : 0
    })
  })
  /** The Solid twin of `NavigationPreviewRail.svelte`. */
  const SolidRailWith = (p: Props) => {
    const [own, rest] = splitProps(p, ["custom"])
    return createComponent(
      SolidPreviewRail as SolidComponent<Props>,
      mergeProps(rest, {
        get preview() {
          return own.custom ? ({ item }: { item: { value: string } }) => text("em", item.value) : undefined
        },
      }),
    )
  }
  const rail = twin(SolidRailWith, NavigationPreviewRail)
  const move = (el: HTMLElement, y: number) =>
    fireEvent.pointerMove(el.querySelector("nav")!, { clientX: 4, clientY: y })

  it.each(<[string, Props][]>[
    ["at rest", { items, modelValue: "b" }],
    ["on the right", { items, modelValue: "a", side: "right", class: "fixed" }],
  ])("%s", async (_, props) => {
    await same(rail, props)
  })

  it.each(<[string, Props][]>[
    ["its own preview", { items, modelValue: "b" }],
    ["a custom preview", { items, modelValue: "b", custom: true }],
    ["a narrow pyramid", { items, modelValue: "c", range: 20 }],
  ])("swells under the pointer and previews: %s", async (_, props) => {
    const got = await same(rail, props, ["onUpdateModelValue"], async (el) => {
      move(el, 30)
      await settle()
      el.querySelectorAll("button")[2]!.click()
    })
    expect(got.log).toEqual([["onUpdateModelValue", "c"]])
    expect(got.steps[1]!.html).toContain("top: 32px")
    expect(got.steps[1]!.html).toContain(props.custom ? "<em>b</em>" : "Beta")
  })

  it("previews the focused tick, and lets go as the pointer leaves", async () => {
    const got = await same(rail, { items }, [], async (el) => {
      el.querySelectorAll("button")[0]!.focus()
      await settle()
      expect(el.innerHTML).toContain("first")
      el.querySelectorAll("button")[0]!.blur()
      move(el, 50)
      await settle()
      fireEvent.pointerLeave(el.querySelector("nav")!)
    })
    expect(got.steps[1]!.html).not.toContain("pointer-events-none")
  })

  it("keeps its ticks still under reduced motion", async () => {
    vi.stubGlobal("matchMedia", (q: string) => ({ matches: q.includes("reduce"), media: q }))
    const got = await same(rail, { items, modelValue: "a" }, [], async (el) => move(el, 30))
    expect(got.steps[1]!.html).toContain("width: 10px")
    expect(got.steps[1]!.html).not.toMatch(/width: (1[1-5]|[2-9]\d)\.\d/)
    vi.unstubAllGlobals()
  })
})

describe("DitherVideoPlayer", () => {
  /** Every media element a stub that plays as told, the calls it took logged. */
  let media: string[]
  function stubMedia(opts: { lockedVolume?: boolean } = {}) {
    media = []
    const state = new WeakMap<HTMLMediaElement, { paused: boolean; time: number; volume: number; muted: boolean }>()
    const of = (el: HTMLMediaElement) => {
      let s = state.get(el)
      if (!s) state.set(el, (s = { paused: true, time: 0, volume: 1, muted: false }))
      return s
    }
    const proto = HTMLMediaElement.prototype
    const fire = (el: HTMLMediaElement, type: string) => el.dispatchEvent(new Event(type))
    vi.spyOn(proto, "paused", "get").mockImplementation(function (this: HTMLMediaElement) {
      return of(this).paused
    })
    vi.spyOn(proto, "play").mockImplementation(function (this: HTMLMediaElement) {
      media.push("play")
      of(this).paused = false
      fire(this, "play")
      return Promise.resolve()
    })
    vi.spyOn(proto, "pause").mockImplementation(function (this: HTMLMediaElement) {
      media.push("pause")
      of(this).paused = true
      fire(this, "pause")
    })
    vi.spyOn(proto, "duration", "get").mockReturnValue(90)
    vi.spyOn(proto, "currentTime", "get").mockImplementation(function (this: HTMLMediaElement) {
      return of(this).time
    })
    vi.spyOn(proto, "currentTime", "set").mockImplementation(function (this: HTMLMediaElement, t: number) {
      media.push(`time ${t}`)
      of(this).time = t
      fire(this, "timeupdate")
    })
    vi.spyOn(proto, "volume", "get").mockImplementation(function (this: HTMLMediaElement) {
      return of(this).volume
    })
    vi.spyOn(proto, "volume", "set").mockImplementation(function (this: HTMLMediaElement, v: number) {
      if (opts.lockedVolume) return
      if (this.isConnected) media.push(`volume ${v.toFixed(2)}`)
      of(this).volume = v
      fire(this, "volumechange")
    })
    vi.spyOn(proto, "muted", "get").mockImplementation(function (this: HTMLMediaElement) {
      return of(this).muted
    })
    vi.spyOn(proto, "muted", "set").mockImplementation(function (this: HTMLMediaElement, m: boolean) {
      media.push(`muted ${m}`)
      of(this).muted = m
      fire(this, "volumechange")
    })
    vi.spyOn(proto, "playbackRate", "set").mockImplementation((r: number) => void media.push(`rate ${r}`))
    HTMLElement.prototype.requestFullscreen = function () {
      media.push(`fullscreen ${this.getAttribute("role")}`)
      return Promise.resolve()
    }
  }
  afterEach(() => {
    delete (HTMLElement.prototype as { requestFullscreen?: unknown }).requestFullscreen
  })
  const player = twin(SolidVideoPlayer, VideoPlayer)

  it("formats its time and cycles its rates in the engine once", () => {
    expect(formatPlayerTime(0)).toBe("0:00")
    expect(formatPlayerTime(75.9)).toBe("1:15")
    expect(PLAYBACK_RATES.map(nextRate)).toEqual([1.25, 1.5, 2, 1])
  })

  it.each(<[string, Props][]>[
    ["no source", {}],
    ["a source", { src: "/film.mp4", poster: "/poster.png", label: "Trailer", color: "orange", class: "w-96" }],
  ])("%s", async (_, props) => {
    stubMedia()
    await same(player, props)
  })

  it("hides its volume where a write does not stick, as its twin does", async () => {
    stubMedia({ lockedVolume: true })
    const got = await same(player, { src: "/film.mp4" })
    expect(got.steps[0]!.html).not.toContain('aria-label="Volume"')
  })

  it("plays, mutes, cycles the rate and goes full screen from its keys", async () => {
    const run = async () => {
      stubMedia()
      const got = await same(player, { src: "/film.mp4" }, [], async (el) => {
        const v = el.querySelector("video")!
        fireEvent(v, new Event("durationchange"))
        const click = (label: string) => el.querySelector<HTMLButtonElement>(`[aria-label="${label}"]`)!.click()
        click("Play")
        await settle()
        click("Pause")
        click("Mute")
        await settle()
        click("Unmute")
        click("Playback speed 1x")
        await settle()
        click("Playback speed 1.25x")
        click("Fullscreen")
        v.click()
        await settle()
      })
      return { got, media }
    }
    const { got, media: calls } = await run()
    expect(calls).toEqual([
      "play",
      "pause",
      "muted true",
      "muted false",
      "rate 1.25",
      "rate 1.5",
      "fullscreen group",
      "play",
      // the twin, again
      "play",
      "pause",
      "muted true",
      "muted false",
      "rate 1.25",
      "rate 1.5",
      "fullscreen group",
      "play",
    ])
    expect(got.steps[1]!.html).toContain('aria-label="Pause"')
    expect(got.steps[1]!.html).toContain("0:00 / 1:30")
    expect(got.steps[1]!.html).toContain("1.5×")
  })

  it("answers the player keyboard, skipping keys a control inside owns", async () => {
    stubMedia()
    const got = await same(player, { src: "/film.mp4" }, [], async (el) => {
      const group = el.querySelector<HTMLElement>('[role="group"]')!
      fireEvent(el.querySelector("video")!, new Event("durationchange"))
      const prevented: boolean[] = []
      for (const key of [" ", "ArrowRight", "ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp", "m", "M", "f", "x", "K"])
        prevented.push(!group.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true })))
      // a key's own press, and a slider's arrows, stay theirs
      fireEvent.keyDown(el.querySelector('[aria-label="Mute"], [aria-label="Unmute"]')!, { key: " " })
      fireEvent.keyDown(el.querySelector('[role="slider"]')!, { key: "ArrowRight" })
      media.push(prevented.map((p) => (p ? "y" : "n")).join(""))
      await settle()
    })
    const half = media.length / 2
    expect(media.slice(0, half)).toEqual(media.slice(half))
    expect(media.slice(0, half)).toEqual([
      "play",
      "time 5",
      "time 10",
      "time 5",
      "volume 0.90",
      "muted false",
      "volume 1.00",
      "muted false",
      "muted true",
      "muted false",
      "fullscreen group",
      "pause",
      // the slider's own arrow, not the player's
      "time 5.1000000000000005",
      "yyyyyynnnny",
    ])
    expect(got.steps[1]!.html).toContain("0:05 / 1:30")
  })

  it("does nothing from its keys without a source", async () => {
    stubMedia()
    await same(player, {}, [], async (el) => {
      fireEvent.keyDown(el.querySelector('[role="group"]')!, { key: " " })
      expect(media).toEqual([])
    })
  })
})
