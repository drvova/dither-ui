// The docs' component packs Feedback, Field, Form, Layout and Media:
// every section of each pack's nav in order under its label (its
// tables' words: `docs-api.spec.ts`), each preview mounting its demo once
// it nears the view, and the demos' own state driving what they show.
import { cleanup, fireEvent, render } from "@testing-library/svelte"
import { flushSync, type Component } from "svelte"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { world } from "@dither-ui/kit/testing/world.ts"
import { FEEDBACK_NAV } from "@/pages/docs/components/feedback-nav"
import { FIELD_NAV } from "@/pages/docs/components/field-nav"
import { FORM_NAV } from "@/pages/docs/components/form-nav"
import { LAYOUT_NAV } from "@/pages/docs/components/layout-nav"
import { MEDIA_NAV } from "@/pages/docs/components/media-nav"
import { LAUNCH_S } from "@/pages/docs/components/rocket"
import FeedbackDocs from "@/pages/docs/components/FeedbackDocs.svelte"
import FieldDocs from "@/pages/docs/components/FieldDocs.svelte"
import FormDocs from "@/pages/docs/components/FormDocs.svelte"
import LayoutDocs from "@/pages/docs/components/LayoutDocs.svelte"
import MediaDocs from "@/pages/docs/components/MediaDocs.svelte"

// No GPU in jsdom: a shader says so, a world keeps to its CPU engine.
vi.mock("@dither-ui/kit/engine/gl.ts", async (original) => ({
  ...(await original<typeof import("@dither-ui/kit/engine/gl.ts")>()),
  createGl: () => null,
}))

const PACKS: [string, Component, readonly { id: string; label: string }[]][] = [
  ["FeedbackDocs", FeedbackDocs, FEEDBACK_NAV],
  ["FieldDocs", FieldDocs, FIELD_NAV],
  ["FormDocs", FormDocs, FORM_NAV],
  ["LayoutDocs", LayoutDocs, LAYOUT_NAV],
  ["MediaDocs", MediaDocs, MEDIA_NAV],
]

let w: ReturnType<typeof world>
let reduced = false
beforeEach(() => {
  w = world()
  // jsdom scrolls nothing: the console follows its newest line
  Element.prototype.scrollTo = () => {}
  reduced = false
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: reduced && query.includes("reduced-motion"),
    addEventListener() {},
    removeEventListener() {},
  }))
})
afterEach(() => {
  cleanup()
  vi.useRealTimers()
  w.restore()
})

const cards = (root: Element) => [...root.querySelectorAll("[data-demo-card]")]
const words = (text: string | null | undefined) => (text ?? "").replace(/\s+/g, " ").trim()
/** The pack mounted with every preview in view. */
function shown(Pack: Component) {
  const view = render(Pack)
  show()
  return view
}
/** Every observed element comes into view, and the demos mount. */
const show = () => {
  w.show()
  flushSync()
}
/** Fake time passes, and the demos apply what it brought. */
const advance = (ms: number) => {
  vi.advanceTimersByTime(ms)
  flushSync()
}
const section = (root: Element, id: string) => root.querySelector(`section[id="${id}"]`)!
const key = (root: Element, name: string) =>
  [...root.querySelectorAll("button")].find((b) => b.textContent?.trim() === name)!

describe.each(PACKS)("%s", (_name, Pack, nav) => {
  it("writes every section of its nav, in order, under its label", async () => {
    const { container } = render(Pack)
    const sections = [...container.querySelectorAll("section[id]")]
    expect(sections.map((s) => s.id)).toEqual(nav.map((n) => n.id))
    expect(sections.map((s) => s.querySelector("h2")?.textContent)).toEqual(nav.map((n) => n.label))
    for (const s of sections) {
      // a direct child of the flow, as the page shows one section at a time
      expect(s.parentElement).toBe(container)
      expect(s.className).toBe("mt-16 scroll-mt-24")
      expect(s.querySelector("h2")?.className).toBe("text-lg tracking-tight")
      expect(s.firstElementChild?.tagName).toBe("H2")
      expect(cards(s).length).toBeGreaterThan(0)
      // the API table closes the section's own content, the line that adds its components after it
      expect(s.lastElementChild?.hasAttribute("data-add-line")).toBe(true)
      expect(s.lastElementChild?.previousElementSibling?.tagName).toBe("DL")
      expect(s.lastElementChild?.querySelector("pre")?.textContent).toMatch(/ add Dither\w+/)
    }
  })

  it("mounts each preview's demo once, when it comes into view", async () => {
    const { container } = render(Pack)
    const all = cards(container)
    const wells = all.map((c) => c.querySelector(".demo-well")!)
    // the quiet frame waits in every well, the prose and the tables are there already
    for (const well of wells) expect(words(well.textContent)).toBe("preview")
    expect(container.querySelectorAll(".demo-well canvas")).toHaveLength(0)
    expect(container.querySelectorAll("table").length).toBe(nav.length)
    show()
    for (const well of wells) {
      expect(well.querySelector(":scope > .w-full > .animate-pulse")).toBeNull()
      expect(well.firstElementChild?.childElementCount).toBe(1)
    }
    // latched: a second report mounts nothing again
    const before = container.querySelectorAll(".demo-well *").length
    show()
    expect(container.querySelectorAll(".demo-well *").length).toBe(before)
  })
})

describe("FeedbackDocs", () => {
  it("rolls each spinner a new seed where it stands", async () => {
    const { container } = shown(FeedbackDocs)
    const s = section(container, "spinner")
    expect([...section(container, "badge").querySelectorAll(".demo-well .grid > div:last-child > *")]).toHaveLength(4)
    const spinners = () => [...s.querySelectorAll(".demo-well .flex-wrap > *")]
    const first = spinners()
    expect(first).toHaveLength(6)
    vi.spyOn(Math, "random").mockReturnValue(0.5)
    await fireEvent.click(key(s, "Roll new spinners"))
    expect(spinners()).toEqual(first)
    vi.restoreAllMocks()
  })
})

describe("FieldDocs", () => {
  const input = (root: Element, selector: string) => root.querySelector<HTMLInputElement>(selector)!

  it("binds every field to its own value", async () => {
    const { container } = shown(FieldDocs)
    const [name, email] = section(container, "input").querySelectorAll<HTMLInputElement>(".demo-well input")
    expect(name.placeholder).toBe("Ada Byte")
    expect(email.value).toBe("not-an-email")
    expect(email.getAttribute("aria-invalid")).toBe("true")
    await fireEvent.input(name, { target: { value: "Rei" } })
    expect(name.value).toBe("Rei")
    expect(section(container, "textarea").querySelector("textarea")?.value).toBe(
      "Dithered interfaces, composed with Svelte.",
    )
    // a field ties its label, its control and its small print
    const field = section(container, "field")
    const website = input(field, "input[placeholder='https://']")
    expect(field.querySelector(`label[for="${website.id}"]`)?.textContent).toBe("Website")
    expect(website.getAttribute("aria-invalid")).toBe("true")
    expect(document.getElementById(website.getAttribute("aria-describedby")!)?.textContent).toContain(
      "That URL does not resolve.",
    )
    const set = section(container, "fieldset")
    expect(set.querySelector("legend")?.textContent).toBe("Profile")
    expect(input(set, "#profile-name").value).toBe("Ada Byte")
    expect(input(set, "#profile-handle").value).toBe("ada")
  })

  it("counts a submit, steps the number and says when the code is whole", async () => {
    const { container } = shown(FieldDocs)
    const form = section(container, "form")
    expect(form.querySelector("form")?.noValidate).toBe(true)
    expect(form.querySelector(".demo-well")?.textContent).toContain("submitted 0 times")
    await fireEvent.submit(form.querySelector("form")!)
    await fireEvent.submit(form.querySelector("form")!)
    expect(form.querySelector(".demo-well")?.textContent).toContain("submitted 2 times")

    const number = section(container, "number-field")
    expect(words(number.querySelector(".demo-well")?.textContent)).toContain("3 / 10")
    await fireEvent.keyDown(number.querySelector("[role='spinbutton']")!, { key: "ArrowUp" })
    expect(words(number.querySelector(".demo-well")?.textContent)).toContain("4 / 10")

    const otp = section(container, "otp-field")
    const boxes = [...otp.querySelectorAll<HTMLInputElement>(".demo-well input")]
    expect(boxes).toHaveLength(6)
    expect(otp.querySelector(".demo-well")?.textContent).not.toContain("complete!")
    for (const [i, b] of boxes.entries()) await fireEvent.input(b, { target: { value: String(i) } })
    expect(otp.querySelector(".demo-well p")?.textContent).toBe("complete!")
  })
})

describe("FormDocs", () => {
  it("turns the switch and the checkboxes, each on its own value", async () => {
    const { container } = shown(FormDocs)
    const toggle = section(container, "switch").querySelector<HTMLElement>("[role='switch']")!
    expect(toggle.getAttribute("aria-label")).toBe("Bloom on hover")
    expect(toggle.getAttribute("aria-checked")).toBe("true")
    await fireEvent.click(toggle)
    expect(toggle.getAttribute("aria-checked")).toBe("false")

    const boxes = [...section(container, "checkbox").querySelectorAll<HTMLElement>("[role='checkbox']")]
    expect(boxes.map((b) => words(b.textContent))).toEqual(["Show grid", "Snap to pixels", "Show rulers"])
    expect(boxes.map((b) => b.getAttribute("aria-checked"))).toEqual(["true", "false", "true"])
    await fireEvent.click(boxes[1])
    expect(boxes.map((b) => b.getAttribute("aria-checked"))).toEqual(["true", "true", "true"])
  })

  it("steps the slider's thumbs, holds the progress at its own level, and each variant at its own", async () => {
    const { container } = shown(FormDocs)
    const slider = section(container, "slider")
    const thumbs = [...slider.querySelectorAll<HTMLElement>("[role='slider']")]
    // one, a range's two, one, then the four variants
    expect(thumbs.map((t) => t.getAttribute("aria-valuenow"))).toEqual(["40", "25", "75", "60", "65", "65", "65", "65"])
    expect(words(slider.querySelector(".demo-well")?.textContent)).toContain("25 – 75")
    const progress = section(container, "progress")
    expect(progress.querySelector(".demo-well")?.textContent).toContain("40%")
    await fireEvent.keyDown(thumbs[0], { key: "ArrowRight" })
    expect(thumbs[0].getAttribute("aria-valuenow")).toBe("41")
    // the progress example holds its own value: a module of its own
    expect(progress.querySelector(".demo-well")?.textContent).toContain("40%")
    expect(progress.querySelector("[role='progressbar']")?.getAttribute("aria-valuenow")).toBe("40")
    // the quality slider steps by ten
    await fireEvent.keyDown(thumbs[3], { key: "ArrowRight" })
    expect(thumbs[3].getAttribute("aria-valuenow")).toBe("70")
    // the gallery stands outside the card, each slider named after its variant
    const gallery = slider.querySelector(":scope > h3 + div")!
    expect([...gallery.querySelectorAll("[role='slider']")].map((t) => t.getAttribute("aria-label"))).toEqual([
      "gradient slider",
      "dotted slider",
      "hatched slider",
      "solid slider",
    ])
    await fireEvent.keyDown(thumbs[5], { key: "ArrowLeft" })
    expect(thumbs.slice(4).map((t) => t.getAttribute("aria-valuenow"))).toEqual(["65", "64", "65", "65"])
  })
})

describe("LayoutDocs", () => {
  it("fills the shell's regions and marks the rail's pick", async () => {
    const { container } = shown(LayoutDocs)
    const shell = section(container, "dither-shell").querySelector(".demo-well")!
    expect(shell.textContent).toContain("acme ops")
    expect(words(shell.textContent)).toContain("production: all systems normal")
    const rail = shell.querySelector("[aria-label='Primary']")!
    const items = [...rail.querySelectorAll("button")]
    expect(items.map((b) => b.getAttribute("aria-label") ?? words(b.textContent))).toHaveLength(4)
    expect(shell.querySelector(".ml-auto.tabular-nums")?.textContent).toBe("Overview")
    await fireEvent.click(items[2])
    expect(shell.querySelector(".ml-auto.tabular-nums")?.textContent).toBe("Data")
    expect(["Requests", "Errors", "P95"].every((label) => shell.textContent?.includes(label))).toBe(true)
    expect(section(container, "rail").querySelector("[aria-label='Demo rail']")).not.toBeNull()
  })

  it("streams a deploy into its console, one run at a time", async () => {
    vi.useFakeTimers()
    const { container } = shown(LayoutDocs)
    const well = section(container, "console").querySelector(".demo-well")!
    const run = key(well, "Run") as HTMLButtonElement
    expect(well.textContent).toContain("build ok (4.2s)")
    expect(well.textContent).not.toContain("deployed to dither-ui.com")
    await fireEvent.click(run)
    expect(run.disabled).toBe(true)
    advance(450 * 2)
    expect(well.textContent).toContain("linting… 0 problems")
    expect(well.textContent).not.toContain("bundling client…")
    advance(450 * 4)
    expect(well.textContent).toContain("deployed to dither-ui.com")
    // the shell's console is its own example's
    expect(section(container, "dither-shell").querySelector(".demo-well")?.textContent).not.toContain(
      "deployed to dither-ui.com",
    )
    expect(run.disabled).toBe(false)
  })

  it("drops a deploy's pending lines when the page goes", async () => {
    vi.useFakeTimers()
    const { container, unmount } = shown(LayoutDocs)
    const before = vi.getTimerCount()
    await fireEvent.click(key(section(container, "console"), "Run"))
    // six lines to come, beside whatever the kit's own key set
    const queued = vi.getTimerCount()
    expect(queued).toBeGreaterThanOrEqual(before + 6)
    unmount()
    expect(vi.getTimerCount()).toBeLessThanOrEqual(queued - 6)
  })

  it("picks the canvas pattern, sizes the grid and reads the zoom", async () => {
    const { container } = shown(LayoutDocs)
    const canvas = section(container, "canvas")
    const group = canvas.querySelector("[role='group'][aria-label='Pattern']")!
    const pressed = () => [...group.querySelectorAll("button")].map((b) => b.getAttribute("aria-pressed"))
    expect([...group.querySelectorAll("button")].map((b) => b.textContent?.trim())).toEqual(["dots", "grid", "plain"])
    expect(pressed()).toEqual(["true", "false", "false"])
    await fireEvent.click(key(group, "plain"))
    expect(pressed()).toEqual(["false", "false", "true"])
    expect(key(group, "plain").className).toContain("bg-card text-foreground")

    const grid = section(container, "grid")
    const range = grid.querySelector<HTMLInputElement>("input[type='range']")!
    expect(range.value).toBe("140")
    expect(grid.querySelectorAll(".demo-well .bg-background\\/60")).toHaveLength(6)
    await fireEvent.input(range, { target: { value: "200" } })
    expect(grid.querySelector("label")?.textContent).toContain("200px")
    expect(grid.querySelector<HTMLElement>(".demo-well .mt-3")?.style.gridTemplateColumns).toContain("200px")

    const infinite = section(container, "infinite-canvas")
    expect(infinite.querySelector(".demo-well")?.textContent).toContain("100%")
    const boards = [...infinite.querySelectorAll<HTMLElement>(".demo-well .absolute.w-40")]
    expect(boards.map((b) => [b.style.left, b.style.top])).toEqual([
      ["32px", "32px"],
      ["280px", "150px"],
    ])
  })
})

describe("MediaDocs", () => {
  it("links each thumbnail to the page its picture names, in the frame it asks for", async () => {
    const { container } = shown(MediaDocs)
    const links = [...section(container, "thumbnail").querySelectorAll<HTMLAnchorElement>(".demo-well a")]
    expect(links.map((a) => [a.getAttribute("aria-label"), a.getAttribute("href")])).toEqual([
      ["The sprite sheet, in the Image docs", "/docs/image"],
      ["The film's poster, in the Video player docs", "/docs/video-player"],
    ])
    expect(links.map((a) => a.getAttribute("style"))).toEqual(["aspect-ratio: 1.618 / 1;", "aspect-ratio: 16 / 9;"])
    expect(links.map((a) => a.querySelector("img")?.getAttribute("src"))).toEqual([
      "/sprites.webp",
      "/trailer/poster.webp",
    ])
  })

  it("advances a picked winner into the final, and resets", async () => {
    const { container } = shown(MediaDocs)
    const well = section(container, "bracket").querySelector(".demo-well")!
    // a side is a key until its match is decided
    const side = (name: string) =>
      [...well.querySelectorAll(".truncate")].filter((el) => el.textContent === name).map((el) => el.parentElement!)
    expect(side("TBD")).toHaveLength(2)
    await fireEvent.click(side("Bayer")[0])
    expect(side("Bayer")).toHaveLength(2)
    expect(side("Bayer")[0].textContent).toContain("winner")
    expect(side("Ordered")[0].className).toContain("line-through")
    await fireEvent.click(side("Threshold")[0])
    expect(side("Threshold")).toHaveLength(2)
    expect(side("TBD")).toHaveLength(0)
    // the final is the reader's to pick too
    await fireEvent.click(side("Threshold")[1])
    expect(side("Threshold")[1].textContent).toContain("winner")
    await fireEvent.click(key(well, "Reset bracket"))
    expect(side("TBD")).toHaveLength(2)
    expect(side("Bayer")).toHaveLength(1)
    expect(side("Bayer")[0].tagName).toBe("BUTTON")
    expect(well.querySelector(".line-through")).toBeNull()
    expect(well.textContent).not.toContain("winner")
  })

  it("moves the schedule's now with its hour", async () => {
    const { container } = shown(MediaDocs)
    const s = section(container, "schedule")
    const range = s.querySelector<HTMLInputElement>("input[type='range']")!
    expect(s.querySelector("label span")?.textContent).toBe("13:30")
    await fireEvent.input(range, { target: { value: "9.25" } })
    expect(s.querySelector("label span")?.textContent).toBe("9:15")
    expect(["Standup", "Design review", "Focus block", "Client call"].every((e) => s.textContent?.includes(e))).toBe(
      true,
    )
  })

  it("stands the worlds under their names and brings the texture's aurora on its switch", async () => {
    const { container } = shown(MediaDocs)
    const s = section(container, "world")
    expect(cards(s)).toHaveLength(3)
    expect([...s.querySelectorAll(".demo-well [role='img']")].map((el) => el.getAttribute("aria-label"))).toEqual([
      "Sample probe, seed 7",
      "A rocket that climbs and bursts",
      "The mascot as a Gaussian capture",
    ])
    const well = cards(s)[0].querySelector(".demo-well")!
    const NAMES = ["wire", "ink", "texture", "ramp", "grain", "bloom", "nudge", "build", "scatter", "engine"]
    const labels = [...well.querySelectorAll("label")].map((l) => words(l.textContent))
    expect(labels.map((l, i) => l.startsWith(NAMES[i]))).toEqual(NAMES.map(() => true))
    expect(well.querySelector(".mb-2.h-\\[48px\\]")).toBeNull()
    const texture = well.querySelectorAll<HTMLInputElement>("input[type='checkbox']")[2]
    await fireEvent.click(texture)
    const aurora = well.querySelector(".mb-2.h-\\[48px\\]")!
    expect(aurora.getAttribute("aria-hidden")).toBe("true")
    // the aurora stands in the frame the world reads it from, over the world it skins
    expect(aurora.parentElement?.nextElementSibling?.getAttribute("aria-label")).toBe("Sample probe, seed 7")
    await fireEvent.click(texture)
    expect(well.querySelector(".mb-2.h-\\[48px\\]")).toBeNull()
    expect(well.querySelector<HTMLSelectElement>("select")?.value).toBe("cpu")
    expect((cards(s)[2].querySelector("input[type='checkbox']") as HTMLInputElement).checked).toBe(true)
  })

  it("flies the rocket on one clock from its key", async () => {
    const { container } = shown(MediaDocs)
    const card = cards(section(container, "world"))[1]
    const launch = key(card, "Launch") as HTMLButtonElement
    expect(launch.disabled).toBe(false)
    // the page's own frames from here on, stepped by hand
    const frames: FrameRequestCallback[] = []
    vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => frames.push(cb))
    vi.spyOn(performance, "now").mockReturnValue(5000)
    // the clock's own frame among whatever the kit asked for
    const steps = () => frames.splice(0).filter((f) => f.name === "step")
    await fireEvent.click(launch)
    const [first, ...none] = steps()
    expect(none).toEqual([])
    first(5000 + 1000)
    flushSync()
    // in flight the key waits, and the clock asks for its next frame
    expect(launch.disabled).toBe(true)
    expect(launch.textContent).toBe("Launch")
    const [second] = steps()
    second(5000 + LAUNCH_S * 1000 + 50)
    flushSync()
    expect(launch.disabled).toBe(false)
    expect(launch.textContent).toBe("Launch again")
    expect(steps()).toEqual([])
    vi.restoreAllMocks()
  })

  it("goes straight to the debris under reduced motion", async () => {
    reduced = true
    const { container } = shown(MediaDocs)
    const card = cards(section(container, "world"))[1]
    await fireEvent.click(key(card, "Launch"))
    const again = key(card, "Launch again") as HTMLButtonElement
    expect(again.disabled).toBe(false)
  })

  it("feeds the CRT shader the aurora beside it", async () => {
    const { container } = shown(MediaDocs)
    const s = section(container, "shader")
    const graph = s.querySelector("[data-graph]")!
    expect([...graph.querySelectorAll("p")].map((p) => p.textContent)).toContain("source: aurora")
    expect(graph.querySelector(".h-\\[70px\\][aria-hidden='true'] canvas")).not.toBeNull()
    expect(graph.querySelector("[aria-label='Aurora through a CRT shader']")).not.toBeNull()
    const mono = s.querySelector<HTMLInputElement>("label input[type='checkbox']")!
    expect(mono.checked).toBe(false)
    await fireEvent.click(mono)
    expect(mono.checked).toBe(true)
    expect(section(container, "video-player").querySelector("[aria-label='The dither-ui film']")).not.toBeNull()
  })
})
