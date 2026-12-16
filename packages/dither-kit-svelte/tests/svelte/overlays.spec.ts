// The overlays against their Solid twins: the same props and children
// render the same markup (in the page or in a portal on the body), and the
// same keys, pointers, focus, timers and stores lead both to the same page,
// the same focus and the same callbacks.
import { fireEvent } from "@testing-library/svelte"
import { createComponent } from "solid-js"
import { createRawSnippet } from "svelte"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { world } from "@dither-ui/kit/testing/world.ts"
import SolidCenterMorphModal from "@dither-ui/kit/solid/CenterMorphModal.tsx"
import SolidCrosshair from "@dither-ui/kit/solid/Crosshair.tsx"
import SolidAlertDialog from "@dither-ui/kit/solid/DitherAlertDialog.tsx"
import SolidContextMenu from "@dither-ui/kit/solid/DitherContextMenu.tsx"
import SolidDialog from "@dither-ui/kit/solid/DitherDialog.tsx"
import SolidDrawer from "@dither-ui/kit/solid/DitherDrawer.tsx"
import SolidDrawerIndent from "@dither-ui/kit/solid/DitherDrawerIndent.tsx"
import SolidMenu from "@dither-ui/kit/solid/DitherMenu.tsx"
import SolidMenubar from "@dither-ui/kit/solid/DitherMenubar.tsx"
import SolidPopover from "@dither-ui/kit/solid/DitherPopover.tsx"
import SolidPreviewCard from "@dither-ui/kit/solid/DitherPreviewCard.tsx"
import SolidToaster from "@dither-ui/kit/solid/DitherToaster.tsx"
import SolidTooltip from "@dither-ui/kit/solid/DitherTooltip.tsx"
import SolidEllipsisTooltip from "@dither-ui/kit/solid/EllipsisTooltip.tsx"
import SolidNotificationStack from "@dither-ui/kit/solid/NotificationStack.tsx"
import { toast as solidToast } from "@dither-ui/kit/solid/runtime/toast.ts"
import SolidWalletCard from "@dither-ui/kit/solid/WalletCard.tsx"
import CenterMorphModal from "../../src/overlays/CenterMorphModal.svelte"
import Crosshair from "../../src/overlays/Crosshair.svelte"
import AlertDialog from "../../src/overlays/DitherAlertDialog.svelte"
import ContextMenu from "../../src/overlays/DitherContextMenu.svelte"
import Dialog from "../../src/overlays/DitherDialog.svelte"
import Drawer from "../../src/overlays/DitherDrawer.svelte"
import Menu from "../../src/overlays/DitherMenu.svelte"
import Menubar from "../../src/overlays/DitherMenubar.svelte"
import Popover from "../../src/overlays/DitherPopover.svelte"
import PreviewCard from "../../src/overlays/DitherPreviewCard.svelte"
import Toaster from "../../src/overlays/DitherToaster.svelte"
import Tooltip from "../../src/overlays/DitherTooltip.svelte"
import EllipsisTooltip from "../../src/overlays/EllipsisTooltip.svelte"
import NotificationStack from "../../src/overlays/NotificationStack.svelte"
import WalletCard from "../../src/overlays/WalletCard.svelte"
import { toast } from "../../src/runtime/toast.svelte"
import { both, digest, layers, markup, type Layer, type Props } from "../support/parity"
import OverlaysNested from "./OverlaysNested.svelte"

const pair = (solid: unknown, svelte: unknown) => layers(solid as never, svelte as never)

beforeEach(() => {
  HTMLElement.prototype.setPointerCapture = () => {}
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

/** A slot holding `html` in a span, as each layer takes one. */
function slot(layer: Layer, html: string): unknown {
  if (layer.name === "svelte") return createRawSnippet(() => ({ render: () => `<span>${html}</span>` }))
  return () => Object.assign(document.createElement("span"), { innerHTML: html })
}

/** Long enough for a microtask, a frame and a transition without CSS. */
const settle = () => new Promise((r) => setTimeout(r, 40))

/** Generated ids, the one thing the layers may spell apart. */
const ids = (html: string) => html.replace(/dk-dialog-[^"]*?-(title|description)"/g, 'dk-dialog-ID-$1"')

/** Who has focus, by the name a reader would give it. */
function focused(): string {
  const el = document.activeElement as HTMLElement | null
  if (!el || el === document.body) return "body"
  return el.id || el.getAttribute("aria-label") || el.getAttribute("role") || el.textContent || el.tagName
}

/** The page as a reader's browser holds it, and who has focus. */
const page = () => `${ids(markup(document.body))}\nfocus:${focused()}`

/** A key outside the overlay that opened it, focused first. */
function opener(): HTMLButtonElement {
  const el = Object.assign(document.createElement("button"), { id: "opener", textContent: "Open" })
  document.body.append(el)
  el.focus()
  return el
}

const active = () => document.activeElement as HTMLElement
const $ = <T extends Element = HTMLElement>(selector: string) => document.querySelector<T>(selector)!
const $$ = (selector: string) => [...document.querySelectorAll<HTMLElement>(selector)]

/** A pointer event at a stamped time, so a swipe's speed is the same in
 * both layers. */
function pointer(el: Element, type: string, at: { x?: number; y?: number; t: number }) {
  const e = new MouseEvent(type, { bubbles: true, cancelable: true, clientX: at.x ?? 0, clientY: at.y ?? 0 })
  Object.defineProperty(e, "timeStamp", { value: at.t })
  Object.defineProperty(e, "pointerId", { value: 1 })
  el.dispatchEvent(e)
}

/** Runs a modal through what a reader does with it: open it, Tab round it,
 * press inside and on the backdrop, Escape and its close key, close it. */
async function modalWalk(
  layer: Layer,
  props: Props,
  close: { key: string; on: string; button: string },
): Promise<string> {
  const trigger = opener()
  try {
    const calls: string[] = []
    const m = await layer.mount(
      { props: { ...props, open: false, [close.key]: () => calls.push(close.key) }, children: "Body" },
      ["open"],
    )
    const seen = [page()]
    await m.set({ open: true })
    await settle()
    seen.push(page())
    for (const shiftKey of [false, false, true, true]) {
      fireEvent.keyDown(active(), { key: "Tab", shiftKey })
      seen.push(focused())
    }
    const panel = $(close.on)
    fireEvent.pointerDown(panel)
    fireEvent.pointerDown(panel.closest(".fixed") ?? panel)
    fireEvent.keyDown(active(), { key: "Escape" })
    fireEvent.click($$("button").find((b) => (b.getAttribute("aria-label") ?? b.textContent) === close.button)!)
    await m.set({ open: false })
    await settle()
    seen.push(page(), calls.join())
    return seen.join("\n")
  } finally {
    trigger.remove()
  }
}

describe("DitherDialog", () => {
  it.each<Props>([
    {},
    { title: "Rename", description: "Pick a name", class: "max-w-lg" },
    { title: "Hold", closeOnBackdrop: false },
  ])("opens, traps, closes and hands focus back as its Solid twin does, %o", async (p) => {
    const [want, got] = await both(pair(SolidDialog, Dialog), (layer) =>
      modalWalk(
        layer,
        { ...p, footer: slot(layer, '<button id="ok">Ok</button>') },
        { key: "onClose", on: "[role=dialog]", button: "Close" },
      ),
    )
    expect(got).toBe(want)
    expect(got).toContain('role="dialog"')
    expect(got).toMatch(/focus:opener\nonClose,onClose/)
  })

  it("renders open from the start as its Solid twin does", async () => {
    const [want, got] = await both(pair(SolidDialog, Dialog), async (layer) => {
      await layer.mount({ props: { open: true, title: "T" }, children: "Body" })
      await settle()
      return page()
    })
    expect(got).toBe(want)
    expect(got).toContain("focus:Close")
  })
})

describe("DitherAlertDialog", () => {
  it.each<Props>([
    { title: "Delete?" },
    { title: "Delete?", description: "Gone for good", danger: true, confirmLabel: "Delete", cancelLabel: "Keep" },
  ])("lands on Cancel, traps, cancels and hands focus back as its Solid twin does, %o", async (p) => {
    const [want, got] = await both(pair(SolidAlertDialog, AlertDialog), async (layer) => {
      const confirmed: string[] = []
      const walk = await modalWalk(
        layer,
        { ...p, onConfirm: () => confirmed.push("confirm") },
        { key: "onCancel", on: "[role=alertdialog] > div", button: (p.cancelLabel as string) ?? "Cancel" },
      )
      return `${walk}\n${confirmed.join()}`
    })
    expect(got).toBe(want)
    expect(got).toContain('role="alertdialog"')
    expect(got).toMatch(/onCancel,onCancel/)
  })

  it("confirms on its key as its Solid twin does", async () => {
    const [want, got] = await both(pair(SolidAlertDialog, AlertDialog), async (layer) => {
      const calls: string[] = []
      await layer.mount({ props: { open: true, title: "Go?", onConfirm: () => calls.push("confirm") } })
      await settle()
      const seen = [page()]
      fireEvent.click($$("button").find((b) => b.textContent?.includes("Confirm"))!)
      seen.push(calls.join())
      return seen.join("\n")
    })
    expect(got).toBe(want)
    expect(got).toMatch(/focus:Cancel\nconfirm$/)
  })
})

describe("CenterMorphModal", () => {
  it.each<Props>([{}, { label: "Gallery", class: "max-w-3xl" }, { closeOnBackdrop: false }])(
    "unfolds, traps, closes and hands focus back as its Solid twin does, %o",
    async (p) => {
      const [want, got] = await both(pair(SolidCenterMorphModal, CenterMorphModal), (layer) =>
        modalWalk(layer, p, { key: "onClose", on: "[role=dialog]", button: "Close" }),
      )
      expect(got).toBe(want)
      expect(got).toContain("dk-cmm-panel")
      expect(got).toMatch(/focus:opener\nonClose,onClose/)
    },
  )
})

describe("DitherDrawer", () => {
  it.each<Props>([
    {},
    { side: "left", title: "Nav" },
    { side: "bottom", title: "Sheet" },
    { side: "bottom", snapPoints: [0.25, 0.75] },
    { modal: false, title: "Side" },
    { dismissible: false, swipe: false },
  ])("opens, holds focus, closes and hands focus back as its Solid twin does, %o", async (p) => {
    const [want, got] = await both(pair(SolidDrawer, Drawer), async (layer) => {
      const trigger = opener()
      try {
        const calls: string[] = []
        const m = await layer.mount(
          { props: { ...p, open: false, onClose: () => calls.push("close") }, children: "Body" },
          ["open"],
        )
        const seen = [page()]
        await m.set({ open: true })
        await settle()
        seen.push(page())
        fireEvent.keyDown(active(), { key: "Tab" })
        fireEvent.keyDown(active(), { key: "Tab", shiftKey: true })
        seen.push(focused())
        const backdrop = $$("[aria-hidden=true].fixed")[0]
        if (backdrop) fireEvent.click(backdrop)
        fireEvent.keyDown($("[role=dialog]"), { key: "Escape" })
        fireEvent.click($("[role=dialog] button[aria-label=Close]"))
        await m.set({ open: false })
        await settle()
        seen.push(page(), calls.join())
        return seen.join("\n")
      } finally {
        trigger.remove()
      }
    })
    expect(got).toBe(want)
    expect(got).toContain('role="dialog"')
    expect(got).toContain("close,close")
  })

  it.each<[Props, { x?: number; y?: number }[], string]>([
    [{}, [{ x: 100 }, { x: 140 }, { x: 240 }], "close"],
    [{}, [{ x: 100 }, { x: 90 }, { x: 60 }], ""],
    [{ side: "left" }, [{ x: 300 }, { x: 200 }, { x: 100 }], "close"],
    [{ side: "bottom", snapPoints: [0.25, 0.75] }, [{ y: 600 }, { y: 500 }, { y: 400 }], "snap 0.75"],
    [{ side: "bottom", snapPoints: [0.25, 0.75] }, [{ y: 400 }, { y: 600 }, { y: 760 }], "close"],
    [{ side: "bottom", snapPoints: [0.25, 0.75], snapPoint: 0.75 }, [{ y: 400 }, { y: 410 }, { y: 420 }], "snap 0.75"],
    [{ swipe: false }, [{ x: 100 }, { x: 300 }, { x: 500 }], ""],
  ])("decides a swipe let go as its Solid twin does, %o %o", async (p, path, decided) => {
    const [want, got] = await both(pair(SolidDrawer, Drawer), async (layer) => {
      const calls: string[] = []
      await layer.mount({
        props: {
          ...p,
          open: true,
          onClose: () => calls.push("close"),
          onUpdateSnapPoint: (s: number) => calls.push(`snap ${s}`),
        },
      })
      await settle()
      const panel = $("[role=dialog]")
      const seen = [markup(document.body)]
      path.forEach((at, i) => pointer(panel, i === 0 ? "pointerdown" : "pointermove", { ...at, t: 1000 + i * 40 }))
      pointer(panel, "pointerup", { ...path[path.length - 1], t: 1000 + path.length * 40 })
      await settle()
      seen.push(markup(document.body), calls.join())
      return seen.join("\n")
    })
    expect(got).toBe(want)
    expect(got.split("\n").at(-1)).toBe(decided)
  })

  it("pushes a drawer and the app's indent back while one opened inside it is open, as its Solid twin does", async () => {
    const solidNested = (props: Props) =>
      createComponent(SolidDrawerIndent, {
        class: "app",
        get children() {
          return createComponent(SolidDrawer, {
            get open() {
              return props.outer as boolean
            },
            title: "Outer",
            get children() {
              return createComponent(SolidDrawer, {
                get open() {
                  return props.inner as boolean
                },
                title: "Inner",
                side: "left",
              })
            },
          })
        },
      })
    const [want, got] = await both(pair(solidNested, OverlaysNested), async (layer) => {
      const m = await layer.mount({ props: { outer: false, inner: false } })
      const seen = [markup(document.body)]
      for (const step of [{ outer: true }, { inner: true }, { inner: false }, { outer: false }]) {
        await m.set(step)
        await settle()
        seen.push(markup(document.body))
      }
      return seen.join("\n")
    })
    expect(got).toBe(want)
    expect(got).toContain("scale-[0.98]")
    expect(got).toContain("brightness(0.75)")
  })
})

const ITEMS = [
  { label: "Copy" },
  { label: "Paste", disabled: true },
  { divider: true },
  { label: "Rename" },
  { label: "Delete", danger: true },
]

describe("DitherMenu", () => {
  it("opens, walks, closes back to its key, picks and closes outside as its Solid twin does", async () => {
    const [want, got] = await both(pair(SolidMenu, Menu), async (layer) => {
      const picked: string[] = []
      const m = await layer.mount({
        props: { items: ITEMS, onSelect: (l: string) => picked.push(l) },
        children: "Edit",
      })
      const key = m.container.querySelector("button")!
      const seen = [markup(m.container)]
      key.focus()
      fireEvent.click(key)
      await settle()
      seen.push(markup(m.container))
      for (const k of ["ArrowDown", "ArrowDown", "ArrowDown", "ArrowUp", "ArrowUp"]) {
        fireEvent.keyDown(active(), { key: k })
        seen.push(focused())
      }
      fireEvent.keyDown(active(), { key: "Escape" })
      await settle()
      seen.push(page())
      fireEvent.click(key)
      await settle()
      seen.push(page())
      fireEvent.click(m.container.querySelector("[role=menuitem]:last-child")!)
      await settle()
      seen.push(page())
      fireEvent.click(key)
      await settle()
      fireEvent.pointerDown(m.container.querySelector("[role=menu]")!)
      seen.push(markup(m.container))
      fireEvent.pointerDown(document.body)
      await settle()
      seen.push(markup(m.container), picked.join())
      return seen.join("\n")
    })
    expect(got).toBe(want)
    expect(got).toContain('role="menu"')
    expect(got).toMatch(/Delete$/)
  })
})

describe("DitherMenubar", () => {
  const menus = [
    { label: "File", items: [{ label: "New" }, { label: "Open" }] },
    { label: "Edit", items: ITEMS },
    { label: "View", items: [{ label: "Zoom" }] },
  ]

  it("opens, switches under the pointer, walks the row and the items, picks as its Solid twin does", async () => {
    const [want, got] = await both(pair(SolidMenubar, Menubar), async (layer) => {
      const picked: string[] = []
      const m = await layer.mount({ props: { menus, onSelect: (a: string, b: string) => picked.push(`${a}/${b}`) } })
      const tops = [...m.container.querySelectorAll<HTMLElement>("[role=menubar] > div > button")]
      const seen = [markup(m.container)]
      fireEvent.pointerEnter(tops[1])
      tops[0].focus()
      fireEvent.click(tops[0])
      await settle()
      seen.push(markup(m.container))
      fireEvent.pointerEnter(tops[1])
      await settle()
      seen.push(markup(m.container))
      for (const k of ["ArrowRight", "ArrowRight", "ArrowLeft", "ArrowDown", "ArrowDown", "Escape"]) {
        fireEvent.keyDown(active(), { key: k })
        await settle()
        seen.push(page())
      }
      fireEvent.keyDown(active(), { key: "ArrowLeft" })
      seen.push(focused())
      fireEvent.click(tops[1])
      await settle()
      fireEvent.click([...m.container.querySelectorAll("[role=menuitem]")].find((b) => b.textContent === "Rename")!)
      await settle()
      seen.push(page())
      fireEvent.click(tops[2])
      await settle()
      fireEvent.pointerDown(document.body)
      await settle()
      seen.push(markup(m.container), picked.join())
      return seen.join("\n")
    })
    expect(got).toBe(want)
    expect(got).toContain('role="menubar"')
    expect(got).toMatch(/Edit\/Rename$/)
  })
})

describe("DitherContextMenu", () => {
  /** A right-click, or a long press's synthetic one, at a point. */
  const contextmenu = (el: Element, x: number, y: number) =>
    el.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true, clientX: x, clientY: y }))

  it("opens at the pointer, kept in view, walks, picks and closes as its Solid twin does", async () => {
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({
      width: 180,
      height: 120,
    } as DOMRect)
    const [want, got] = await both(pair(SolidContextMenu, ContextMenu), async (layer) => {
      const picked: string[] = []
      const m = await layer.mount({
        props: { items: ITEMS, onSelect: (l: string) => picked.push(l) },
        children: "Area",
      })
      const area = m.container.querySelector("span")!
      const seen = [page()]
      contextmenu(area, 40, 50)
      await settle()
      seen.push(page())
      for (const k of ["ArrowDown", "ArrowDown", "ArrowUp"]) {
        fireEvent.keyDown(active(), { key: k })
        seen.push(focused())
      }
      fireEvent.keyDown(active(), { key: "Escape" })
      await settle()
      seen.push(page())
      // near the view's corner, it flips inward
      contextmenu(area, 1020, 760)
      await settle()
      seen.push(page())
      fireEvent.pointerDown($("[role=menu]"))
      fireEvent.click($$("[role=menuitem]").find((b) => b.textContent === "Rename")!)
      await settle()
      seen.push(page())
      contextmenu(area, 10, 10)
      await settle()
      fireEvent.pointerDown(document.body)
      await settle()
      seen.push(page())
      contextmenu(area, 10, 10)
      await settle()
      window.dispatchEvent(new Event("blur"))
      await settle()
      seen.push(page(), picked.join())
      return seen.join("\n")
    })
    expect(got).toBe(want)
    expect(got).toContain("left: 836px; top: 640px")
    expect(got).toMatch(/Rename$/)
  })
})

describe("DitherPopover", () => {
  it.each<Props>([{}, { align: "center" }, { align: "end" }])(
    "hangs under its trigger and asks to close outside or on Escape as its Solid twin does, %o",
    async (p) => {
      const [want, got] = await both(pair(SolidPopover, Popover), async (layer) => {
        const calls: string[] = []
        const m = await layer.mount(
          {
            props: {
              ...p,
              open: false,
              trigger: slot(layer, "<button>Open</button>"),
              onClose: () => calls.push("close"),
            },
            children: "Panel",
          },
          ["open"],
        )
        const seen = [markup(m.container)]
        await m.set({ open: true })
        await settle()
        seen.push(markup(m.container))
        fireEvent.pointerDown(m.container.querySelector("button")!)
        fireEvent.pointerDown(document.body)
        fireEvent.keyDown(window, { key: "Escape" })
        fireEvent.keyDown(window, { key: "Enter" })
        await m.set({ open: false })
        await settle()
        fireEvent.pointerDown(document.body)
        seen.push(markup(m.container), calls.join())
        return seen.join("\n")
      })
      expect(got).toBe(want)
      expect(got).toMatch(/close,close$/)
    },
  )
})

describe("DitherTooltip", () => {
  it.each<Props>([{ text: "Copy" }, { text: "Save", delay: 50 }])(
    "shows after its delay and hides as its Solid twin does, %o",
    async (p) => {
      vi.useFakeTimers()
      const [want, got] = await both(pair(SolidTooltip, Tooltip), async (layer) => {
        const m = await layer.mount({ props: p, children: "Key" })
        const root = m.container.firstElementChild!
        const seen = [markup(m.container)]
        fireEvent.pointerEnter(root)
        await vi.advanceTimersByTimeAsync(40)
        seen.push(markup(m.container))
        await vi.advanceTimersByTimeAsync(300)
        seen.push(markup(m.container))
        fireEvent.pointerLeave(root)
        await vi.advanceTimersByTimeAsync(40)
        seen.push(markup(m.container))
        fireEvent.focusIn(root.firstElementChild!)
        await vi.advanceTimersByTimeAsync(400)
        seen.push(markup(m.container))
        fireEvent.keyDown(root.firstElementChild!, { key: "Escape" })
        await vi.advanceTimersByTimeAsync(40)
        seen.push(markup(m.container))
        return seen.join("\n")
      })
      expect(got).toBe(want)
      expect(got).toContain('role="tooltip"')
    },
  )
})

describe("DitherPreviewCard", () => {
  it.each<Props>([{}, { delay: 100 }])(
    "opens after its delay, holds under the pointer and closes as its Solid twin does, %o",
    async (p) => {
      vi.useFakeTimers()
      const [want, got] = await both(pair(SolidPreviewCard, PreviewCard), async (layer) => {
        const m = await layer.mount({ props: { ...p, trigger: slot(layer, "<a href='/u'>@u</a>") }, children: "Card" })
        const hang = m.container.querySelector(".inline-block > .inline-block")!
        const seen = [markup(m.container)]
        fireEvent.pointerEnter(hang)
        await vi.advanceTimersByTimeAsync(450)
        seen.push(markup(m.container))
        fireEvent.pointerLeave(hang)
        await vi.advanceTimersByTimeAsync(50)
        fireEvent.pointerEnter(m.container.querySelector("div")!)
        await vi.advanceTimersByTimeAsync(200)
        seen.push(markup(m.container))
        fireEvent.pointerLeave(m.container.querySelector("div")!)
        await vi.advanceTimersByTimeAsync(200)
        seen.push(markup(m.container))
        fireEvent.focusIn(hang.firstElementChild!)
        await vi.advanceTimersByTimeAsync(450)
        seen.push(markup(m.container))
        fireEvent.keyDown(hang.firstElementChild!, { key: "Escape" })
        await vi.advanceTimersByTimeAsync(50)
        seen.push(markup(m.container))
        return seen.join("\n")
      })
      expect(got).toBe(want)
      expect(got).toContain("w-64")
    },
  )
})

describe("DitherToaster", () => {
  it("lists the store's toasts, paints their rails and lets them go on time or on a press, as its Solid twin does", async () => {
    const w = world()
    vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(24)
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] })
    try {
      const [want, got] = await both(pair(SolidToaster, Toaster), async (layer) => {
        const raise = layer.name === "solid" ? solidToast : toast
        await layer.mount({})
        const seen = [markup(document.body)]
        raise("Saved")
        raise("Failed", { color: "red", duration: 1000 })
        raise("Synced", { color: "green", duration: 6000 })
        await vi.advanceTimersByTimeAsync(0)
        await w.frame(16)
        seen.push(
          markup(document.body),
          $$("canvas")
            .map((c) => digest(w.shown(c as HTMLCanvasElement).data))
            .join(),
        )
        await vi.advanceTimersByTimeAsync(1000)
        seen.push(markup(document.body))
        fireEvent.click($("[aria-label=Dismiss]"))
        await vi.advanceTimersByTimeAsync(0)
        seen.push(markup(document.body))
        await vi.advanceTimersByTimeAsync(6000)
        seen.push(markup(document.body))
        return seen.join("\n")
      })
      expect(got).toBe(want)
      expect(got).toContain("Failed")
      expect(got).toMatch(/48\/\w+,48\/\w+,48\/\w+/)
    } finally {
      w.restore()
    }
  })
})

const NOTES = [
  { id: "a", title: "Build passed", body: "main, 2m", time: "now", icon: "✓", color: "green" },
  { id: "b", title: "Deploy", body: "to pages", time: "1m" },
  { id: "c", title: "Review asked" },
  { id: "d", title: "Hidden fourth" },
]

describe("NotificationStack", () => {
  it.each<Props>([
    { items: NOTES },
    { items: NOTES, variant: "fan", color: "red", class: "w-80" },
    { items: NOTES, variant: "condensed", maxVisible: 4, collapsedLabel: "Inbox", expandedLabel: "All" },
    { items: [], emptyLabel: "Nothing" },
    { items: NOTES.slice(0, 1), modelValue: true },
  ])("folds, expands under the hand and pins open as its Solid twin does, %o", async (p) => {
    const [want, got] = await both(pair(SolidNotificationStack, NotificationStack), async (layer) => {
      const calls: string[] = []
      const m = await layer.mount(
        {
          props: {
            ...p,
            onUpdateModelValue: (v: boolean) => calls.push(`model ${v}`),
            onViewall: () => calls.push("all"),
          },
        },
        ["modelValue"],
      )
      const root = m.container.firstElementChild!
      const seen = [markup(m.container)]
      fireEvent.pointerEnter(root)
      await settle()
      seen.push(markup(m.container))
      fireEvent.pointerLeave(root)
      await settle()
      seen.push(markup(m.container))
      const first = m.container.querySelector<HTMLElement>("button[aria-expanded]")
      if (first) {
        fireEvent.focusIn(first)
        fireEvent.click(first)
        await settle()
        seen.push(markup(m.container))
        fireEvent.click([...m.container.querySelectorAll("button")].find((b) => b.textContent?.includes("→"))!)
        fireEvent.focusOut(first)
        await m.set({ modelValue: true })
        await settle()
        seen.push(markup(m.container))
      }
      seen.push(calls.join())
      return seen.join("\n")
    })
    expect(got).toBe(want)
    expect(got).toContain('role="group"')
  })
})

describe("EllipsisTooltip", () => {
  it.each<[Props, number]>([
    [{}, 300],
    [{ as: "p", class: "w-20" }, 300],
    [{}, 50],
    [{ enabled: false }, 300],
  ])("titles itself only when clipped, as its Solid twin does, %o %i", async (p, scroll) => {
    let resize: (() => void) | undefined
    vi.stubGlobal(
      "ResizeObserver",
      class {
        constructor(cb: () => void) {
          resize = cb
        }
        observe() {}
        disconnect() {}
      },
    )
    let width = scroll
    vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockImplementation(() => width)
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(100)
    const [want, got] = await both(pair(SolidEllipsisTooltip, EllipsisTooltip), async (layer) => {
      width = scroll
      const m = await layer.mount({ props: p, children: "  A long line of text  " })
      await settle()
      const seen = [markup(m.container)]
      width = 300 - scroll + 50
      resize?.()
      await settle()
      seen.push(markup(m.container))
      return seen.join("\n")
    })
    expect(got).toBe(want)
    expect(got).toContain("block truncate")
  })
})

const ACCOUNTS = [
  { value: "main", label: "Main", address: "0x12345678901234567890", balance: 1234.5, change: 2.4 },
  { value: "save", label: "Savings", address: "0xabc", balance: 99, change: -1.25, color: "blue" },
]

describe("WalletCard", () => {
  it.each<Props>([
    { accounts: ACCOUNTS },
    { accounts: ACCOUNTS, modelValue: "save", currency: "€", color: "blue", notifications: true, class: "w-96" },
    { accounts: ACCOUNTS, defaultHidden: true, balance: 5, change: 0, recent: ["eth", "usdc"] },
  ])("switches, searches, masks, copies and acts as its Solid twin does, %o", async (p) => {
    vi.stubGlobal("navigator", { clipboard: { writeText: async () => {} } })
    const [want, got] = await both(pair(SolidWalletCard, WalletCard), async (layer) => {
      const calls: string[] = []
      const m = await layer.mount(
        {
          props: {
            ...p,
            onUpdateModelValue: (v: string) => calls.push(`model ${v}`),
            onAction: (a: string) => calls.push(`action ${a}`),
            onSearch: (q: string) => calls.push(`search ${q}`),
            onSubmit: (q: string) => calls.push(`submit ${q}`),
            onNotify: () => calls.push("notify"),
          },
        },
        ["modelValue", "balance"],
      )
      const c = m.container
      const button = (label: string) =>
        [...c.querySelectorAll<HTMLElement>("button")].find(
          (b) => b.getAttribute("aria-label") === label || b.textContent?.includes(label),
        )!
      const seen = [markup(c)]
      // the switcher: open, pick, back to its key
      fireEvent.click(c.querySelector("[aria-haspopup=listbox]")!)
      await settle()
      seen.push(markup(c))
      fireEvent.click(button("Savings"))
      await m.set({ modelValue: "save" })
      await settle()
      seen.push(page())
      // reopened, Escape closes it back to its key
      fireEvent.click(c.querySelector("[aria-haspopup=listbox]")!)
      await settle()
      fireEvent.keyDown(window, { key: "Escape" })
      await settle()
      seen.push(page())
      // the search: open, type, a recent row, Enter, a press outside
      fireEvent.click(button("Search wallet"))
      await settle()
      seen.push(page())
      const input = c.querySelector("input")!
      input.value = "bt"
      fireEvent.input(input)
      fireEvent.keyDown(input, { key: "Enter" })
      await settle()
      seen.push(markup(c))
      input.value = ""
      fireEvent.input(input)
      await settle()
      seen.push(markup(c))
      const row = [...c.querySelectorAll<HTMLElement>("button")].find((b) => b.textContent?.includes("usdc"))
      if (row) fireEvent.click(row)
      fireEvent.pointerDown(document.body)
      await settle()
      seen.push(markup(c))
      // the mask, the bell, the actions, a new balance
      const mask = c.querySelector("[aria-pressed]")!
      fireEvent.click(mask)
      await settle()
      seen.push(markup(c))
      fireEvent.click(mask)
      fireEvent.click(button("Notifications"))
      for (const a of ["Send", "Deposit", "Swap", "Buy"]) fireEvent.click(button(a))
      await m.set({ balance: 42.5 })
      await settle()
      seen.push(markup(c))
      // the address copies, and says so a moment
      fireEvent.click(button("Copy address"))
      await settle()
      seen.push(markup(c), calls.join())
      return seen.join("\n")
    })
    expect(got).toBe(want)
    expect(got).toContain("Address copied")
    expect(got).toContain("action buy")
  })
})

describe("Crosshair", () => {
  it.each<Props>([{}, { color: "#ff0000", thickness: 2, class: "h-40" }])(
    "follows the pointer and hides as it leaves, as its Solid twin does, %o",
    async (p) => {
      vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({ left: 10, top: 20 } as DOMRect)
      const [want, got] = await both(pair(SolidCrosshair, Crosshair), async (layer) => {
        const m = await layer.mount({ props: p, children: "Plot" })
        const area = m.container.firstElementChild!
        const seen = [markup(m.container)]
        fireEvent.pointerMove(area, { clientX: 50, clientY: 70 })
        await settle()
        seen.push(markup(m.container))
        fireEvent.pointerLeave(area)
        await settle()
        seen.push(markup(m.container))
        return seen.join("\n")
      })
      expect(got).toBe(want)
      expect(got).toContain("left: 40px")
    },
  )
})
