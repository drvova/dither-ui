// The pickers family against its Solid twins: the same props render the
// same markup (ids each layer generates read alike), and the same keys,
// clicks, pointers, typing and drops give the same callbacks with the same
// arguments, the same values, the same focus and, for the signature pad,
// the same strokes on its canvas.
import { fireEvent } from "@testing-library/svelte"
import type { Component as SolidComponent } from "solid-js"
import { createRawSnippet, flushSync, type Component } from "svelte"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import SolidSelect from "@dither-ui/kit/solid/DitherSelect.tsx"
import SolidCombobox from "@dither-ui/kit/solid/DitherCombobox.tsx"
import SolidAutocomplete from "@dither-ui/kit/solid/DitherAutocomplete.tsx"
import SolidCommand from "@dither-ui/kit/solid/DitherCommand.tsx"
import SolidCascadeSelect from "@dither-ui/kit/solid/CascadeSelect.tsx"
import SolidListBox from "@dither-ui/kit/solid/ListBox.tsx"
import SolidTransferList from "@dither-ui/kit/solid/TransferList.tsx"
import SolidLanguageSelect from "@dither-ui/kit/solid/LanguageSelect.tsx"
import SolidMultiSelect from "@dither-ui/kit/solid/MultiSelect.tsx"
import SolidTagInput from "@dither-ui/kit/solid/TagInput.tsx"
import SolidMentionInput from "@dither-ui/kit/solid/MentionInput.tsx"
import SolidKeyValueInput from "@dither-ui/kit/solid/KeyValueInput.tsx"
import SolidScrubInput from "@dither-ui/kit/solid/ScrubInput.tsx"
import SolidSearchInput from "@dither-ui/kit/solid/SearchInput.tsx"
import SolidFileInput from "@dither-ui/kit/solid/FileInput.tsx"
import SolidColorPicker from "@dither-ui/kit/solid/ColorPicker.tsx"
import SolidFontPicker from "@dither-ui/kit/solid/FontPicker.tsx"
import SolidIconPicker from "@dither-ui/kit/solid/IconPicker.tsx"
import SolidSignaturePad from "@dither-ui/kit/solid/SignaturePad.tsx"
import SolidCalendar from "@dither-ui/kit/solid/Calendar.tsx"
import SolidDatePicker from "@dither-ui/kit/solid/DatePicker.tsx"
import SolidMonthPicker from "@dither-ui/kit/solid/MonthPicker.tsx"
import { world } from "@dither-ui/kit/testing/world.ts"
import Select from "../../src/pickers/Select.svelte"
import Combobox from "../../src/pickers/Combobox.svelte"
import Autocomplete from "../../src/pickers/Autocomplete.svelte"
import Command from "../../src/pickers/Command.svelte"
import CascadeSelect from "../../src/pickers/CascadeSelect.svelte"
import ListBox from "../../src/pickers/ListBox.svelte"
import TransferList from "../../src/pickers/TransferList.svelte"
import LanguageSelect from "../../src/pickers/LanguageSelect.svelte"
import MultiSelect from "../../src/pickers/MultiSelect.svelte"
import TagInput from "../../src/pickers/TagInput.svelte"
import MentionInput from "../../src/pickers/MentionInput.svelte"
import KeyValueInput from "../../src/pickers/KeyValueInput.svelte"
import ScrubInput from "../../src/pickers/ScrubInput.svelte"
import SearchInput from "../../src/pickers/SearchInput.svelte"
import FileInput from "../../src/pickers/FileInput.svelte"
import ColorPicker from "../../src/pickers/ColorPicker.svelte"
import FontPicker from "../../src/pickers/FontPicker.svelte"
import IconPicker from "../../src/pickers/IconPicker.svelte"
import SignaturePad from "../../src/pickers/SignaturePad.svelte"
import Calendar from "../../src/pickers/Calendar.svelte"
import DatePicker from "../../src/pickers/DatePicker.svelte"
import MonthPicker from "../../src/pickers/MonthPicker.svelte"
import { both, layers, markup, type Layer, type Mounted, type Props } from "../support/parity"

type Twin = [SolidComponent<Props>, Component<Props>]
const twin = (solid: unknown, svelte: unknown): Twin => [solid as never, svelte as never]

let w: ReturnType<typeof world>
beforeEach(() => {
  w = world()
  // Every box measures 40 by 20 css px, at the page's origin.
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 0, 40, 20))
  // A fixed today: Wednesday 11 March 2026, noon.
  vi.useFakeTimers({ toFake: ["Date"] })
  vi.setSystemTime(new Date(2026, 2, 11, 12))
})
afterEach(() => {
  w.restore()
  vi.useRealTimers()
  vi.restoreAllMocks()
})

/** Lets both frameworks run what a change queued. */
async function settle() {
  for (let i = 0; i < 6; i++) await Promise.resolve()
  flushSync()
  for (let i = 0; i < 6; i++) await Promise.resolve()
}

/** The ids each layer generates (`createUniqueId`, `$props.id()`) read
 * alike, and a style's declarations in name order: jsdom moves a
 * declaration Solid updates alone to the end, which no browser paints
 * differently. */
const norm = (html: string) =>
  html
    .replace(/dk-(select|command|listbox)-.+?-(listbox|option-\d+|opt-\d+|list|\d+)(?=["\s])/g, "dk-$1-#-$2")
    .replace(/style="([^"]*)"/g, (_, css: string) => `style="${css.split(/;\s*/).filter(Boolean).sort().join("; ")}"`)

function boxed(el: Element): Element {
  const box = document.createElement("div")
  box.append(el.cloneNode(true))
  return box
}

/** What a layer shows: its markup (what it portalled out included), each
 * field's value and checked state, and what holds the focus. */
function seen(container: HTMLElement) {
  const page = [container, ...[...document.body.children].filter((c) => c !== container && !c.contains(container))]
  const fields = page.flatMap((root) => [
    ...root.querySelectorAll<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>("input, textarea, select"),
  ])
  const focus = document.activeElement
  return {
    html: page.map((root) => norm(markup(root === container ? root : boxed(root)))).join("\n"),
    values: fields.map((f) => [f.value, "checked" in f ? f.checked : null]),
    focus: focus && focus !== document.body ? norm(markup(boxed(focus))) : null,
  }
}

type Drive = {
  props?: Props | ((layer: Layer["name"]) => Props)
  /** Props set later, named up front for Solid's getters. */
  keys?: string[]
  /** Callbacks recorded, in order, with their arguments. */
  spies?: string[]
  /** A recorded `onUpdateModelValue` is handed back as this prop, as a
   * parent holding the value would. */
  model?: string
}

type Act = (el: HTMLElement, m: Mounted, log: unknown[][]) => unknown

/** What a callback was handed, as a spec reads it back. */
const arg = (a: unknown): unknown =>
  a instanceof Event ? a.type : a instanceof File ? `file:${a.name}` : Array.isArray(a) ? a.map(arg) : a

async function drive([solid, svelte]: Twin, d: Drive, act?: Act) {
  return both(layers(solid, svelte), async (layer) => {
    const log: unknown[][] = []
    const held: { m?: Mounted } = {}
    const props = { ...(typeof d.props === "function" ? d.props(layer.name) : d.props) }
    for (const name of d.spies ?? [])
      props[name] = (...args: unknown[]) => {
        log.push([name, ...args.map(arg)])
        if (d.model && name === "onUpdateModelValue") void held.m?.set({ [d.model]: args[0] })
      }
    const keys = [...new Set([...Object.keys(props), ...(d.keys ?? []), ...(d.model ? [d.model] : [])])]
    const mounted = (held.m = await layer.mount({ props }, keys))
    await settle()
    if (act) {
      await act(mounted.container, mounted, log)
      await settle()
    }
    const out = { ...seen(mounted.container), log }
    // a focus left on a field would carry into the next layer's run
    ;(document.activeElement as HTMLElement | null)?.blur?.()
    return out
  })
}

/** Both layers showed and heard the same, and showed something. */
async function same(t: Twin, d: Drive, act?: Act) {
  const [want, got] = await drive(t, d, act)
  expect(got).toEqual(want)
  expect(got.html.length).toBeGreaterThan(20)
  return got
}

const key = async (el: Element | null, key: string, init: KeyboardEventInit = {}) => {
  fireEvent.keyDown(el!, { key, ...init })
  await settle()
}
const type = async (el: Element | null, value: string) => {
  ;(el as HTMLInputElement).value = value
  fireEvent.input(el!)
  await settle()
}
const click = async (el: Element | null) => {
  fireEvent.click(el!)
  await settle()
}
const q = (el: ParentNode, selector: string) => el.querySelector<HTMLElement>(selector)!
const qa = (el: ParentNode, selector: string) => [...el.querySelectorAll<HTMLElement>(selector)]

const OPTIONS = [
  { value: "a", label: "Alpha" },
  { value: "b", label: "Beta", disabled: true },
  { value: "c", label: "Gamma" },
  { value: "d", label: "Delta" },
]

describe("DitherSelect", () => {
  const t = twin(SolidSelect, Select)
  it.each<Props>([
    { options: OPTIONS, modelValue: "" },
    { options: OPTIONS, modelValue: "c", color: "yellow", class: "w-40" },
    { options: OPTIONS, modelValue: "a", invalid: true, placeholder: "Pick", "aria-label": "Letter" },
    { options: OPTIONS, modelValue: "a", disabled: true },
  ])("renders as its Solid twin, %o", async (props) => {
    expect((await same(t, { props })).html).toContain('aria-haspopup="listbox"')
  })

  it("opens on a click, walks past a disabled option, and picks with Enter, focus back on the trigger", async () => {
    const got = await same(
      t,
      { props: { options: OPTIONS, modelValue: "a" }, spies: ["onUpdateModelValue"], model: "modelValue" },
      async (el) => {
        await click(q(el, "button"))
        await key(q(el, "button"), "ArrowDown")
        await key(q(el, "button"), "End")
        await key(q(el, "button"), "Home")
        await key(q(el, "button"), "ArrowDown")
        await key(q(el, "button"), "Enter")
        await settle()
      },
    )
    expect(got.log).toEqual([["onUpdateModelValue", "c"]])
    expect(got.focus).toContain('aria-haspopup="listbox"')
  })

  it("opens on the last option with ArrowUp, closes on Escape, Tab and a press outside", async () => {
    const got = await same(
      t,
      { props: { options: OPTIONS, modelValue: "" }, spies: ["onUpdateModelValue"] },
      async (el) => {
        await key(q(el, "button"), "ArrowUp")
        expect(q(el, "button").getAttribute("aria-activedescendant")).toMatch(/option-3$/)
        await key(q(el, "button"), "Escape")
        await key(q(el, "button"), " ")
        await key(q(el, "button"), "Tab")
        await click(q(el, "button"))
        fireEvent.pointerDown(document.body)
        await settle()
        await w.frame(16)
      },
    )
    expect(got.html).toContain('aria-expanded="false"')
  })

  it("highlights under the pointer and picks a clicked option, never a disabled one", async () => {
    const got = await same(
      t,
      { props: { options: OPTIONS, modelValue: "a" }, spies: ["onUpdateModelValue"], model: "modelValue" },
      async (el) => {
        await click(q(el, "button"))
        fireEvent.pointerEnter(qa(el, "[role=option]")[2])
        await settle()
        expect(q(el, "button").getAttribute("aria-activedescendant")).toMatch(/option-2$/)
        await click(qa(el, "[role=option]")[1])
        await click(qa(el, "[role=option]")[3])
      },
    )
    expect(got.log).toEqual([["onUpdateModelValue", "d"]])
  })
})

describe("DitherCombobox", () => {
  const t = twin(SolidCombobox, Combobox)
  it.each<Props>([
    { options: OPTIONS, modelValue: "" },
    { options: OPTIONS, modelValue: "c", placeholder: "Find", class: "w-40", color: "green" },
    { options: OPTIONS, modelValue: "a", disabled: true },
  ])("renders as its Solid twin, %o", async (props) => {
    await same(t, { props })
  })

  it("filters as it is typed, walks the matches and picks with Enter", async () => {
    const got = await same(
      t,
      { props: { options: OPTIONS, modelValue: "a" }, spies: ["onUpdateModelValue"], model: "modelValue" },
      async (el) => {
        await type(q(el, "input"), "ta")
        expect(qa(el, "[role=option]").map((o) => o.textContent)).toEqual(["Beta", "Delta"])
        await key(q(el, "input"), "ArrowDown")
        await key(q(el, "input"), "Enter")
        await type(q(el, "input"), "zz")
        expect(el.textContent).toContain("no matches")
      },
    )
    expect(got.log).toEqual([["onUpdateModelValue", "d"]])
  })

  it("snaps the text back on Escape and on blur, and follows a value set from outside", async () => {
    await same(t, { props: { options: OPTIONS, modelValue: "a" } }, async (el, m) => {
      await click(q(el, "input"))
      await type(q(el, "input"), "gam")
      await key(q(el, "input"), "Escape")
      expect((q(el, "input") as HTMLInputElement).value).toBe("Alpha")
      await type(q(el, "input"), "del")
      fireEvent.blur(q(el, "input"))
      await settle()
      await m.set({ modelValue: "c" })
      await key(q(el, "input"), "ArrowDown")
      fireEvent.pointerEnter(qa(el, "[role=option]")[0])
      await settle()
    })
  })
})

describe("DitherAutocomplete", () => {
  const t = twin(SolidAutocomplete, Autocomplete)
  const SUGGESTIONS = ["apple", "apricot", "banana", "grape"]
  it.each<Props>([
    { suggestions: SUGGESTIONS, modelValue: "" },
    { suggestions: SUGGESTIONS, modelValue: "ap", placeholder: "Fruit", class: "w-40", disabled: true },
  ])("renders as its Solid twin, %o", async (props) => {
    await same(t, { props })
  })

  it("hands on the text, filters, wraps the arrows and takes a suggestion", async () => {
    const got = await same(
      t,
      { props: { suggestions: SUGGESTIONS, modelValue: "" }, spies: ["onUpdateModelValue"], model: "modelValue" },
      async (el) => {
        await type(q(el, "input"), "ap")
        await key(q(el, "input"), "ArrowUp")
        await key(q(el, "input"), "ArrowDown")
        await key(q(el, "input"), "ArrowDown")
        await key(q(el, "input"), "Enter")
        await key(q(el, "input"), "ArrowDown")
        await key(q(el, "input"), "Escape")
        await click(q(el, "input"))
        await click(q(el, "[role=option]"))
      },
    )
    expect(got.log).toEqual([
      ["onUpdateModelValue", "ap"],
      ["onUpdateModelValue", "apricot"],
      ["onUpdateModelValue", "apricot"],
    ])
  })
})

describe("DitherCommand", () => {
  const t = twin(SolidCommand, Command)
  const ITEMS = [
    { value: "new", label: "New file", group: "File", kbd: "N" },
    { value: "open", label: "Open file", group: "File" },
    { value: "theme", label: "Toggle theme", group: "View" },
    { value: "help", label: "Help" },
  ]
  it("renders closed as its Solid twin: an empty portal", async () => {
    const [want, got] = await drive(t, { props: { open: false, items: ITEMS } })
    expect(got).toEqual(want)
    expect(got.html).toBe("\n<div></div>")
  })

  it.each<Props>([
    { open: true, items: ITEMS },
    { open: true, items: ITEMS, placeholder: "Run…", class: "w-96" },
    { open: true, items: [], empty: "Nothing here." },
  ])("renders as its Solid twin, %o", async (props) => {
    await same(t, { props })
  })

  it("draws an empty state handed in with the query", async () => {
    const empty = (layer: Layer["name"]) =>
      layer === "solid"
        ? ({ query }: { query: string }) => {
            const el = document.createElement("em")
            el.textContent = `No ${query}`
            return el
          }
        : createRawSnippet((scope: () => { query: string }) => ({ render: () => `<em>No ${scope().query}</em>` }))
    const got = await same(t, { props: (layer) => ({ open: true, items: ITEMS, empty: empty(layer) }) }, async () => {
      await type(q(document.body, "[role=combobox]"), " zzz ")
    })
    expect(got.html).toContain("<em>No zzz</em>")
  })

  it("opens with the focus in its field, walks, runs with Enter and closes", async () => {
    const got = await same(
      t,
      { props: { open: false, items: ITEMS }, spies: ["onSelect", "onClose"], keys: ["open"] },
      async (_, m) => {
        await m.set({ open: true })
        await settle()
        const input = q(document.body, "[role=combobox]")
        expect(document.activeElement).toBe(input)
        await key(input, "ArrowDown")
        await key(input, "End")
        await key(input, "ArrowDown")
        await key(input, "ArrowUp")
        await key(input, "Home")
        await key(input, "Tab")
        await type(input, "file")
        await key(input, "ArrowDown")
        fireEvent.pointerMove(qa(document.body, "[role=option]")[0])
        await settle()
        await key(input, "Enter")
        await key(input, "Escape")
        await click(q(document.body, '[aria-hidden="true"].absolute'))
        await m.set({ open: false })
        await m.set({ open: true })
      },
    )
    expect(got.log).toEqual([["onSelect", "new"], ["onClose"], ["onClose"], ["onClose"]])
  })
})

describe("DitherCascadeSelect", () => {
  const t = twin(SolidCascadeSelect, CascadeSelect)
  const TREE = [
    { value: "eu", children: [{ value: "fr", children: [{ value: "paris" }, { value: "lyon" }] }, { value: "de" }] },
    { value: "na", children: [{ value: "us" }] },
  ]
  it.each<Props>([
    { tree: TREE },
    { tree: TREE, value: ["eu", "fr"], placeholders: ["Region", "Country"], class: "mt-2" },
    { tree: TREE, value: ["eu", "fr", "lyon"], disabled: true },
    {},
  ])("renders as its Solid twin, %o", async (props) => {
    await same(t, { props })
  })

  it("opens the next level on a pick, clears the deeper ones on a parent's change, and follows a new value", async () => {
    const got = await same(
      t,
      { props: { tree: TREE }, spies: ["onUpdateModelValue"], keys: ["value"] },
      async (el, m) => {
        const pick = async (i: number, value: string) => {
          const s = qa(el, "select")[i] as HTMLSelectElement
          s.value = value
          fireEvent.change(s)
          await settle()
        }
        await pick(0, "eu")
        await pick(1, "fr")
        await pick(2, "paris")
        await pick(0, "na")
        await m.set({ value: ["eu", "de"] })
      },
    )
    expect(got.log).toEqual([
      ["onUpdateModelValue", ["eu"]],
      ["onUpdateModelValue", ["eu", "fr"]],
      ["onUpdateModelValue", ["eu", "fr", "paris"]],
      ["onUpdateModelValue", ["na"]],
    ])
  })
})

describe("DitherListBox", () => {
  const t = twin(SolidListBox, ListBox)
  const LIST = ["one", "two", "three"]
  it.each<Props>([
    { options: LIST },
    { options: LIST, value: "two", "aria-label": "Numbers", class: "w-40" },
    { options: LIST, disabled: true, "aria-labelledby": "lbl" },
    {},
  ])("renders as its Solid twin, %o", async (props) => {
    await same(t, { props })
  })

  it("walks with the arrows, Home and End, commits with Enter, Space and a click", async () => {
    const got = await same(
      t,
      { props: { options: LIST }, spies: ["onUpdateModelValue", "onSelect"], model: "value" },
      async (el) => {
        const list = q(el, "[role=listbox]")
        await key(list, "Enter")
        await key(list, "ArrowDown")
        await key(list, "ArrowDown")
        await key(list, "ArrowDown")
        await key(list, "Enter")
        await key(list, "Home")
        await key(list, "ArrowUp")
        await key(list, " ")
        await key(list, "End")
        fireEvent.mouseMove(qa(el, "[role=option]")[1])
        await settle()
        await click(qa(el, "[role=option]")[1])
      },
    )
    expect(got.log).toEqual([
      ["onUpdateModelValue", "three"],
      ["onSelect", "three"],
      ["onUpdateModelValue", "one"],
      ["onSelect", "one"],
      ["onUpdateModelValue", "two"],
      ["onSelect", "two"],
    ])
  })
})

describe("DitherTransferList", () => {
  const t = twin(SolidTransferList, TransferList)
  const POOL = ["red", "green", "blue"]
  it.each<Props>([
    { source: POOL },
    { source: POOL, value: ["green"], sourceLabel: "Pool", targetLabel: "Picked", class: "w-80" },
    { source: POOL, value: POOL, disabled: true },
  ])("renders as its Solid twin, %o", async (props) => {
    await same(t, { props })
  })

  it("moves the checked items across and back, and flushes either side", async () => {
    const got = await same(
      t,
      { props: { source: POOL }, spies: ["onUpdateModelValue"], model: "value" },
      async (el) => {
        const check = async (i: number) => {
          const box = qa(el, "input")[i] as HTMLInputElement
          box.checked = !box.checked
          fireEvent.change(box)
          await settle()
        }
        const button = (label: string) => qa(el, "button").find((b) => b.textContent!.includes(label))!
        await check(0)
        await check(2)
        await click(button("Add →"))
        await check(2)
        await click(button("Remove"))
        await click(button("Add all"))
        await click(button("Remove all"))
      },
    )
    expect(got.log).toEqual([
      ["onUpdateModelValue", ["red", "blue"]],
      ["onUpdateModelValue", ["red"]],
      ["onUpdateModelValue", ["red", "green", "blue"]],
      ["onUpdateModelValue", []],
    ])
  })
})

describe("DitherLanguageSelect", () => {
  const t = twin(SolidLanguageSelect, LanguageSelect)
  it.each<Props>([
    {},
    { modelValue: "ja", class: "w-40", id: "lang" },
    { modelValue: "", includeDefault: true, defaultLabel: "Auto", disabled: true, "aria-label": "Speak" },
  ])("renders as its Solid twin, %o", async (props) => {
    await same(t, { props })
  })

  it("hands on the tag picked", async () => {
    const got = await same(
      t,
      { props: { modelValue: "en" }, spies: ["onUpdateModelValue"], model: "modelValue" },
      async (el) => {
        const s = q(el, "select") as HTMLSelectElement
        s.value = "fr"
        fireEvent.change(s)
      },
    )
    expect(got.log).toEqual([["onUpdateModelValue", "fr"]])
  })
})

describe("DitherMultiSelect", () => {
  const t = twin(SolidMultiSelect, MultiSelect)
  const POOL = ["solid", "svelte", "vue", "react"]
  it.each<Props>([
    { options: POOL },
    { options: POOL, value: ["vue", "solid"], placeholder: "Find", class: "w-60" },
    { options: POOL, value: ["vue"], disabled: true },
  ])("renders as its Solid twin, %o", async (props) => {
    await same(t, { props })
  })

  it("filters as it is typed, checks and unchecks, and removes a chip", async () => {
    const got = await same(
      t,
      { props: { options: POOL }, spies: ["onUpdateModelValue", "onSearch"], model: "value" },
      async (el) => {
        await type(q(el, "input[type=search]"), "S")
        const box = async (i: number) => {
          const b = qa(el, "input[type=checkbox]")[i] as HTMLInputElement
          b.checked = !b.checked
          fireEvent.change(b)
          await settle()
        }
        await box(1)
        await box(0)
        await box(1)
        await type(q(el, "input[type=search]"), "zz")
        await click(q(el, "button[aria-label='Remove solid']"))
      },
    )
    expect(got.log).toEqual([
      ["onSearch", "S"],
      ["onUpdateModelValue", ["svelte"]],
      ["onUpdateModelValue", ["svelte", "solid"]],
      ["onUpdateModelValue", ["solid"]],
      ["onSearch", "zz"],
      ["onUpdateModelValue", []],
    ])
  })
})

describe("DitherTagInput", () => {
  const t = twin(SolidTagInput, TagInput)
  it.each<Props>([
    {},
    { modelValue: ["one", "two"], placeholder: "Label", class: "w-60" },
    { modelValue: ["one"], disabled: true },
  ])("renders as its Solid twin, %o", async (props) => {
    await same(t, { props })
  })

  it("adds on Enter, comma and blur, drops a duplicate, holds its max and pulls back on Backspace", async () => {
    const got = await same(
      t,
      { props: { modelValue: ["One"], max: 3 }, spies: ["onUpdateModelValue"], model: "modelValue" },
      async (el) => {
        const input = () => q(el, "input")
        await type(input(), " two ")
        await key(input(), "Enter")
        await type(input(), "ONE")
        await key(input(), ",")
        await key(input(), "Backspace")
        await type(input(), "three")
        fireEvent.blur(input())
        await settle()
        await type(input(), "four")
        await key(input(), "Enter")
        await click(q(el, "button[aria-label='Remove One']"))
      },
    )
    expect(got.log).toEqual([
      ["onUpdateModelValue", ["One", "two"]],
      ["onUpdateModelValue", ["One"]],
      ["onUpdateModelValue", ["One", "three"]],
      ["onUpdateModelValue", ["One", "three", "four"]],
      ["onUpdateModelValue", ["three", "four"]],
    ])
  })
})

describe("DitherMentionInput", () => {
  const t = twin(SolidMentionInput, MentionInput)
  const PEOPLE = ["alice", "alan", "bob", "al-x"]
  it.each<Props>([
    {},
    { modelValue: "hi", options: PEOPLE, placeholder: "Say", rows: 5, class: "h-20" },
    { disabled: true },
  ])("renders as its Solid twin, %o", async (props) => {
    await same(t, { props })
  })

  it("opens on an @ before the caret, walks, inserts with Enter and Tab, and closes on Escape", async () => {
    const got = await same(
      t,
      { props: { modelValue: "", options: PEOPLE }, spies: ["onUpdateModelValue", "onMention"], model: "modelValue" },
      async (el) => {
        const ta = q(el, "textarea")
        const keyUp = async (k: string) => {
          fireEvent.keyUp(ta, { key: k })
          await settle()
        }
        await type(ta, "hi @al")
        await keyUp("l")
        expect(qa(el, "[role=option]").map((o) => o.textContent)).toEqual(["alice", "alan", "al-x"])
        await key(ta, "ArrowUp")
        await key(ta, "ArrowDown")
        await key(ta, "Enter")
        await w.frame(0)
        await type(ta, "hi @alan and @b")
        await keyUp("b")
        await key(ta, "Tab")
        await type(ta, "x @a")
        fireEvent.click(ta)
        await settle()
        await key(ta, "Escape")
        await keyUp("Escape")
        await keyUp("a")
        fireEvent.mouseMove(qa(el, "[role=option]")[1])
        fireEvent.mouseDown(qa(el, "[role=option]")[1])
        await settle()
      },
    )
    expect(got.log).toEqual([
      ["onUpdateModelValue", "hi @al"],
      ["onUpdateModelValue", "hi @alice "],
      ["onMention", "alice"],
      ["onUpdateModelValue", "hi @alan and @b"],
      ["onUpdateModelValue", "hi @alan and @bob "],
      ["onMention", "bob"],
      ["onUpdateModelValue", "x @a"],
      ["onUpdateModelValue", "x @alan "],
      ["onMention", "alan"],
    ])
  })
})

describe("DitherKeyValueInput", () => {
  const t = twin(SolidKeyValueInput, KeyValueInput)
  const ROWS = [
    { key: "a", value: "1" },
    { key: "b", value: "2" },
  ]
  it.each<Props>([{}, { modelValue: ROWS, class: "w-80" }, { modelValue: ROWS, disabled: true }])(
    "renders as its Solid twin, %o",
    async (props) => {
      await same(t, { props })
    },
  )

  it("hands on the whole array on each edit, add and remove, keeping a field's focus", async () => {
    const got = await same(
      t,
      { props: { modelValue: ROWS }, spies: ["onUpdateModelValue"], model: "modelValue" },
      async (el) => {
        qa(el, "input")[1].focus()
        await type(qa(el, "input")[1], "10")
        await type(qa(el, "input")[2], "c")
        await click(qa(el, "button").at(-1)!)
        await click(q(el, "button[aria-label='Remove row 1']"))
      },
    )
    expect(got.log).toEqual([
      [
        "onUpdateModelValue",
        [
          { key: "a", value: "10" },
          { key: "b", value: "2" },
        ],
      ],
      [
        "onUpdateModelValue",
        [
          { key: "a", value: "10" },
          { key: "c", value: "2" },
        ],
      ],
      [
        "onUpdateModelValue",
        [
          { key: "a", value: "10" },
          { key: "c", value: "2" },
          { key: "", value: "" },
        ],
      ],
      [
        "onUpdateModelValue",
        [
          { key: "c", value: "2" },
          { key: "", value: "" },
        ],
      ],
    ])
  })
})

describe("DitherScrubInput", () => {
  const t = twin(SolidScrubInput, ScrubInput)
  it.each<Props>([
    {},
    { modelValue: 2.5, step: 0.1, min: -5, max: 5, class: "w-40", id: "amt" },
    { modelValue: 7, disabled: true, placeholder: "n" },
  ])("renders as its Solid twin, %o", async (props) => {
    await same(t, { props })
  })

  it("scrubs by the pointer's travel in steps, snapped and held in its bounds, and steps under the keys", async () => {
    const got = await same(
      t,
      { props: { modelValue: 1, step: 0.5, min: 0, max: 20 }, spies: ["onUpdateModelValue"], model: "modelValue" },
      async (el) => {
        const grip = q(el, "[role=slider]")
        fireEvent.pointerDown(grip, { clientX: 10, button: 0 })
        fireEvent.pointerMove(window, { clientX: 15 })
        await settle()
        fireEvent.pointerMove(window, { clientX: 100 })
        await settle()
        fireEvent.pointerUp(window)
        fireEvent.pointerMove(window, { clientX: 0 })
        await settle()
        await key(grip, "ArrowRight")
        await key(grip, "PageDown")
        await key(grip, "Home")
        await key(grip, "x")
      },
    )
    expect(got.log).toEqual([
      ["onUpdateModelValue", 3.5],
      ["onUpdateModelValue", 20],
      ["onUpdateModelValue", 20],
      ["onUpdateModelValue", 15],
      ["onUpdateModelValue", 0],
    ])
  })
})

describe("DitherSearchInput", () => {
  const t = twin(SolidSearchInput, SearchInput)
  it.each<Props>([{}, { modelValue: "dither", placeholder: "Find", class: "w-40", id: "q" }, { disabled: true }])(
    "renders as its Solid twin, %o",
    async (props) => {
      await same(t, { props })
    },
  )

  it("hands on the text, clears on Escape and on its key, the caller's keydown heard for other keys", async () => {
    const heard: string[] = []
    const got = await same(
      t,
      {
        props: (layer) => ({
          modelValue: "",
          [layer === "solid" ? "onKeyDown" : "onkeydown"]: (e: KeyboardEvent) => heard.push(e.key),
        }),
        spies: ["onUpdateModelValue", "onClear"],
        model: "modelValue",
      },
      async (el) => {
        await type(q(el, "input"), "dots")
        await key(q(el, "input"), "a")
        await key(q(el, "input"), "Escape")
        await type(q(el, "input"), "grain")
        await click(q(el, "button[aria-label='Clear search']"))
      },
    )
    expect(heard).toEqual(["a", "a"])
    expect(got.log).toEqual([
      ["onUpdateModelValue", "dots"],
      ["onUpdateModelValue", ""],
      ["onClear"],
      ["onUpdateModelValue", "grain"],
      ["onUpdateModelValue", ""],
      ["onClear"],
    ])
  })
})

describe("DitherFileInput", () => {
  const t = twin(SolidFileInput, FileInput)
  const a = new File(["abc"], "a.txt")
  const b = new File([new Uint8Array(2048)], "b.png")
  it.each<Props>([
    {},
    { modelValue: [a, b], accept: "image/*", buttonLabel: "Browse", class: "w-80" },
    { modelValue: [a], disabled: true, multiple: true },
  ])("renders as its Solid twin, %o", async (props) => {
    await same(t, { props })
  })

  it("takes picked and dropped files, removes one and clears all", async () => {
    const got = await same(
      t,
      { props: { multiple: true }, spies: ["onUpdateModelValue", "onChange"], model: "modelValue" },
      async (el) => {
        const input = q(el, "input[type=file]")
        Object.defineProperty(input, "files", { configurable: true, value: [a] })
        fireEvent.change(input)
        await settle()
        const zone = q(el, "label")
        fireEvent.dragOver(zone)
        await settle()
        expect(zone.className).toContain("border-accent/70")
        fireEvent.drop(zone, { dataTransfer: { files: [b] } })
        await settle()
        await click(q(el, "button[aria-label='Remove a.txt']"))
        await click(qa(el, "button").at(-1)!)
      },
    )
    expect(got.log).toEqual([
      ["onUpdateModelValue", ["file:a.txt"]],
      ["onChange", ["file:a.txt"]],
      ["onUpdateModelValue", ["file:a.txt", "file:b.png"]],
      ["onChange", ["file:a.txt", "file:b.png"]],
      ["onUpdateModelValue", ["file:b.png"]],
      ["onChange", ["file:b.png"]],
      ["onUpdateModelValue", []],
      ["onChange", []],
    ])
  })
})

describe("DitherColorPicker", () => {
  const t = twin(SolidColorPicker, ColorPicker)
  it.each<Props>([{}, { modelValue: "#33aa66", class: "w-72" }, { modelValue: "#12", disabled: true }])(
    "renders as its Solid twin, %o",
    async (props) => {
      await same(t, { props })
    },
  )

  it("picks off the plane and the strip, nudges under the arrows and takes a typed hex", async () => {
    const got = await same(
      t,
      { props: { modelValue: "#33aa66" }, spies: ["onUpdateModelValue"], model: "modelValue" },
      async (el) => {
        const [plane, hue] = qa(el, "[role=slider]")
        fireEvent.pointerDown(plane, { clientX: 30, clientY: 5, button: 0 })
        await settle()
        fireEvent.pointerMove(window, { clientX: 10, clientY: 15 })
        fireEvent.pointerUp(window)
        await settle()
        fireEvent.pointerDown(hue, { clientX: 20, button: 0 })
        fireEvent.pointerUp(window)
        await settle()
        await key(plane, "ArrowLeft")
        await key(plane, "ArrowUp", { shiftKey: true })
        await key(hue, "ArrowRight", { shiftKey: true })
        await key(hue, "ArrowLeft")
        await type(q(el, "input"), "ff00")
        await type(q(el, "input"), "#zz")
      },
    )
    expect(got.log.length).toBe(8)
    expect(got.log.at(-1)).toEqual(["onUpdateModelValue", "#ff00"])
  })
})

describe("DitherFontPicker", () => {
  const t = twin(SolidFontPicker, FontPicker)
  it.each<Props>([
    {},
    { modelValue: "'Charter', 'Georgia', 'Times New Roman', serif", class: "w-60" },
    { disabled: true },
  ])("renders as its Solid twin, %o", async (props) => {
    await same(t, { props })
  })

  it("hands on the stack picked", async () => {
    const got = await same(t, { props: {}, spies: ["onUpdateModelValue"], model: "modelValue" }, async (el) => {
      await click(qa(el, "input")[5])
    })
    expect(got.log).toEqual([["onUpdateModelValue", "'JetBrains Mono', 'Cascadia Code', 'Consolas', monospace"]])
  })
})

describe("DitherIconPicker", () => {
  const t = twin(SolidIconPicker, IconPicker)
  it.each<Props>([{ modelValue: "Close" }, { modelValue: "Search", size: 20, placeholder: "Find", class: "w-60" }])(
    "renders as its Solid twin, %o",
    async (props) => {
      await same(t, { props })
    },
  )

  it("filters the glyphs, picks one and says when none match", async () => {
    const got = await same(t, { props: {}, spies: ["onUpdateModelValue"], model: "modelValue" }, async (el) => {
      await type(q(el, "input[type=search]"), " ARR ")
      await click(qa(el, "input[type=radio]")[0])
      await type(q(el, "input[type=search]"), "nothing-like-it")
    })
    expect(got.log).toHaveLength(1)
    expect(got.html).toContain("No icons match “nothing-like-it”")
  })
})

describe("DitherSignaturePad", () => {
  const t = twin(SolidSignaturePad, SignaturePad)
  /** Every call and setting a canvas's 2D context took, in order. */
  let strokes: string[]
  beforeEach(() => {
    strokes = []
    HTMLCanvasElement.prototype.getContext = function () {
      const record =
        (name: string) =>
        (...args: unknown[]) =>
          void strokes.push(`${name}(${args.join(",")})`)
      return new Proxy(
        {},
        {
          get: (_, name) => record(String(name)),
          set: (_, name, value) => (strokes.push(`${String(name)}=${value}`), true),
        },
      )
    } as unknown as typeof HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.toDataURL = () => `data:image/png;strokes=${strokes.length}`
  })

  it.each<Props>([{}, { width: 300, height: 100, placeholder: "Sign", class: "w-80" }, { disabled: true }])(
    "renders as its Solid twin, %o",
    async (props) => {
      await same(t, { props })
    },
  )

  it("draws a stroke under the pointer, hands on the drawing as it ends, and clears", async () => {
    const [want, got] = await drive(t, { props: {}, spies: ["onUpdateModelValue", "onChange"] }, async (el, _, log) => {
      const pad = q(el, "canvas")
      fireEvent.pointerDown(pad, { clientX: 4, clientY: 5, button: 0 })
      fireEvent.pointerMove(pad, { clientX: 10, clientY: 12 })
      fireEvent.pointerMove(pad, { clientX: 20, clientY: 8 })
      fireEvent.pointerUp(pad)
      fireEvent.pointerLeave(pad)
      fireEvent.pointerMove(pad, { clientX: 30, clientY: 8 })
      await click(q(el, "button"))
      log.push(["strokes", strokes.splice(0)])
    })
    expect(got).toEqual(want)
    expect(got.log[0]).toEqual(["onUpdateModelValue", expect.stringMatching(/^data:image\/png;strokes=/)])
    expect(got.log.at(-1)).toEqual([
      "strokes",
      expect.arrayContaining(["moveTo(4,5)", "lineTo(10,12)", "lineTo(20,8)", "clearRect(0,0,420,160)"]),
    ])
  })
})

describe("DitherCalendar", () => {
  const t = twin(SolidCalendar, Calendar)
  it.each<Props>([
    {},
    { modelValue: "2026-03-20", class: "w-72" },
    { modelValue: "2025-12-31", min: "2025-12-10", max: "2026-01-05" },
    { modelValue: "not a date", disabled: true },
  ])("renders as its Solid twin, %o", async (props) => {
    await same(t, { props })
  })

  it("moves the day under the arrows, pages months, jumps to the week's edges and picks, held in its bounds", async () => {
    const got = await same(
      t,
      {
        props: { modelValue: "2026-03-11", min: "2026-02-01", max: "2026-04-30" },
        spies: ["onUpdateModelValue", "onSelect"],
        model: "modelValue",
      },
      async (el) => {
        const grid = q(el, "[role=grid]")
        for (const k of ["ArrowRight", "ArrowDown", "Home", "End", "ArrowUp", "ArrowLeft", "PageDown", "PageDown"])
          await key(grid, k)
        await key(grid, "PageUp")
        await key(grid, "PageUp")
        await key(grid, "PageUp")
        await key(grid, "Enter")
        await key(grid, "x")
        await click(q(el, "button[aria-label='Next month']"))
        await click(q(el, "button[aria-label='Next month']"))
        await click(q(el, "#dk-cal-2026-04-14"))
        await click(q(el, "button[aria-label='Previous month']"))
      },
    )
    const update = (iso: string) => ["onUpdateModelValue", iso]
    expect(got.log).toEqual([
      ...["03-12", "03-19", "03-16", "03-22", "03-15", "03-14", "04-14", "04-30", "03-30", "03-02", "02-02"].map((d) =>
        update(`2026-${d}`),
      ),
      update("2026-02-02"),
      ["onSelect", "2026-02-02"],
      update("2026-04-14"),
      ["onSelect", "2026-04-14"],
    ])
  })

  it("re-centres on a value set outside the month in view", async () => {
    await same(t, { props: { modelValue: "2026-03-11" }, keys: ["modelValue"] }, async (_, m) => {
      await m.set({ modelValue: "2026-03-30" })
      await m.set({ modelValue: "2027-07-04" })
    })
  })
})

describe("DitherDatePicker", () => {
  const t = twin(SolidDatePicker, DatePicker)
  it.each<Props>([
    {},
    { modelValue: "2026-03-04", class: "w-60" },
    { modelValue: "soon", placeholder: "When" },
    { disabled: true },
  ])("renders as its Solid twin, %o", async (props) => {
    await same(t, { props })
  })

  it("opens on its day, picks with focus back on the field, and dismisses on Escape and a press outside", async () => {
    const got = await same(
      t,
      { props: { modelValue: "2026-03-04" }, spies: ["onUpdateModelValue", "onSelect"], model: "modelValue" },
      async (el) => {
        await click(q(el, "button"))
        expect(document.activeElement?.id).toBe("dk-cal-2026-03-04")
        await key(q(el, "[role=grid]"), "ArrowRight")
        await click(q(el, "#dk-cal-2026-03-12"))
        await click(q(el, "button"))
        await key(q(el, "[role=grid]"), "Escape")
        await click(q(el, "button"))
        fireEvent.pointerDown(document.body)
        await settle()
      },
    )
    expect(got.log).toEqual([
      ["onUpdateModelValue", "2026-03-05"],
      ["onUpdateModelValue", "2026-03-12"],
      ["onSelect", "2026-03-12"],
    ])
    expect(got.html).toContain("Mar 12, 2026")
  })
})

describe("DitherMonthPicker", () => {
  const t = twin(SolidMonthPicker, MonthPicker)
  it.each<Props>([{}, { modelValue: "2025-11", class: "w-64" }, { modelValue: "2026-03", disabled: true }])(
    "renders as its Solid twin, %o",
    async (props) => {
      await same(t, { props })
    },
  )

  it("roams the grid, wraps, shifts the year and picks", async () => {
    const got = await same(
      t,
      { props: { modelValue: "2026-01" }, spies: ["onUpdateModelValue"], model: "modelValue" },
      async (el) => {
        const grid = q(el, "[role=group]")
        await key(grid, "ArrowLeft")
        await key(grid, "ArrowUp")
        await key(grid, "ArrowDown")
        await key(grid, "ArrowRight")
        await key(grid, "PageUp")
        await key(grid, "Enter")
        await key(grid, "PageDown")
        await key(grid, "x")
        await click(q(el, "button[aria-label='Next year']"))
        await click(qa(el, "[role=group] button")[4])
        await click(q(el, "button[aria-label='Previous year']"))
      },
    )
    expect(got.log).toEqual([
      ["onUpdateModelValue", "2026-12"],
      ["onUpdateModelValue", "2026-09"],
      ["onUpdateModelValue", "2026-12"],
      ["onUpdateModelValue", "2026-01"],
      ["onUpdateModelValue", "2025-01"],
      ["onUpdateModelValue", "2027-05"],
    ])
  })
})
