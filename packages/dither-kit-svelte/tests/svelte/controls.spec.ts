// The controls family against its Solid twins: the same props and children
// render the same markup (ids each layer generates read alike), paint the
// same canvas bytes, follow a prop changed later, and answer the same keys,
// clicks, pointers and typing with the same callbacks, the same values and
// the same focus.
import { fireEvent } from "@solidjs/testing-library"
import { createComponent, splitProps, type Component as SolidComponent, type JSX } from "solid-js"
import { createRawSnippet, flushSync, type Component } from "svelte"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import type { ScreenKind } from "@dither-ui/kit/engine/pixel.ts"
import SolidButton from "@dither-ui/kit/solid/DitherButton.tsx"
import SolidBadge from "@dither-ui/kit/solid/DitherBadge.tsx"
import SolidToggle from "@dither-ui/kit/solid/DitherToggle.tsx"
import SolidToggleGroup from "@dither-ui/kit/solid/DitherToggleGroup.tsx"
import SolidField from "@dither-ui/kit/solid/DitherField.tsx"
import SolidInput from "@dither-ui/kit/solid/DitherInput.tsx"
import SolidTextarea from "@dither-ui/kit/solid/DitherTextarea.tsx"
import SolidFieldset from "@dither-ui/kit/solid/DitherFieldset.tsx"
import SolidForm from "@dither-ui/kit/solid/DitherForm.tsx"
import SolidInputGroup from "@dither-ui/kit/solid/InputGroup.tsx"
import SolidCheckbox from "@dither-ui/kit/solid/DitherCheckbox.tsx"
import SolidCheckboxCard from "@dither-ui/kit/solid/CheckboxCard.tsx"
import SolidCheckboxGroup from "@dither-ui/kit/solid/DitherCheckboxGroup.tsx"
import SolidSwitch from "@dither-ui/kit/solid/DitherSwitch.tsx"
import SolidRadioGroup from "@dither-ui/kit/solid/DitherRadioGroup.tsx"
import SolidSlider from "@dither-ui/kit/solid/DitherSlider.tsx"
import SolidNumberField from "@dither-ui/kit/solid/DitherNumberField.tsx"
import SolidOtpField from "@dither-ui/kit/solid/DitherOtpField.tsx"
import SolidRating from "@dither-ui/kit/solid/DitherRating.tsx"
import SolidEmailInput from "@dither-ui/kit/solid/EmailInput.tsx"
import SolidPasswordInput from "@dither-ui/kit/solid/PasswordInput.tsx"
import SolidPhoneInput from "@dither-ui/kit/solid/PhoneInput.tsx"
import SolidCurrencyInput from "@dither-ui/kit/solid/CurrencyInput.tsx"
import SolidHotkeyInput from "@dither-ui/kit/solid/HotkeyInput.tsx"
import SolidCodeInput from "@dither-ui/kit/solid/CodeInput.tsx"
import SolidInlineEdit from "@dither-ui/kit/solid/InlineEdit.tsx"
import SolidKnob from "@dither-ui/kit/solid/Knob.tsx"
import SolidChoiceChips from "@dither-ui/kit/solid/ChoiceChips.tsx"
import SolidColorSwatch from "@dither-ui/kit/solid/ColorSwatch.tsx"
import { world } from "@dither-ui/kit/testing/world.ts"
import Badge from "../../src/controls/Badge.svelte"
import Button from "../../src/controls/Button.svelte"
import Toggle from "../../src/controls/Toggle.svelte"
import ToggleGroup from "../../src/controls/ToggleGroup.svelte"
import Field from "../../src/controls/Field.svelte"
import Input from "../../src/controls/Input.svelte"
import Textarea from "../../src/controls/Textarea.svelte"
import Fieldset from "../../src/controls/Fieldset.svelte"
import Form from "../../src/controls/Form.svelte"
import InputGroup from "../../src/controls/InputGroup.svelte"
import Checkbox from "../../src/controls/Checkbox.svelte"
import CheckboxCard from "../../src/controls/CheckboxCard.svelte"
import CheckboxGroup from "../../src/controls/CheckboxGroup.svelte"
import Switch from "../../src/controls/Switch.svelte"
import RadioGroup from "../../src/controls/RadioGroup.svelte"
import Slider from "../../src/controls/Slider.svelte"
import NumberField from "../../src/controls/NumberField.svelte"
import OtpField from "../../src/controls/OtpField.svelte"
import Rating from "../../src/controls/Rating.svelte"
import EmailInput from "../../src/controls/EmailInput.svelte"
import PasswordInput from "../../src/controls/PasswordInput.svelte"
import PhoneInput from "../../src/controls/PhoneInput.svelte"
import CurrencyInput from "../../src/controls/CurrencyInput.svelte"
import HotkeyInput from "../../src/controls/HotkeyInput.svelte"
import CodeInput from "../../src/controls/CodeInput.svelte"
import InlineEdit from "../../src/controls/InlineEdit.svelte"
import Knob from "../../src/controls/Knob.svelte"
import ChoiceChips from "../../src/controls/ChoiceChips.svelte"
import ColorSwatch from "../../src/controls/ColorSwatch.svelte"
import { both, digest, layers, markup, type Layer, type Mounted, type Props } from "../support/parity"
import ControlsInField from "./ControlsInField.svelte"

type Twin = [SolidComponent<Props>, Component<Props>]
const twin = (solid: unknown, svelte: unknown): Twin => [solid as never, svelte as never]

let w: ReturnType<typeof world>
beforeEach(() => {
  w = world()
  // Every box measures 40 by 20 css px, at the page's origin.
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 0, 40, 20))
  // jsdom has no pointer capture: a capture taken is held.
  Element.prototype.setPointerCapture = () => {}
  Element.prototype.hasPointerCapture = () => true
})
afterEach(() => {
  w.restore()
  vi.restoreAllMocks()
})

/** Lets both frameworks run what a change queued: microtasks, then
 * Svelte's effects. */
async function settle() {
  for (let i = 0; i < 6; i++) await Promise.resolve()
  flushSync()
  for (let i = 0; i < 6; i++) await Promise.resolve()
}

/** The ids each layer generates (`createUniqueId`, `$props.id()`), read alike. */
const norm = (html: string) => html.replace(/dk-(field|chips)-[^"\s]*?-(control|help|label|choice)/g, "dk-$1-#-$2")

/** A copy of `el` in a box of its own, to read as markup. */
function boxed(el: Element): Element {
  const box = document.createElement("div")
  box.append(el.cloneNode(true))
  return box
}

/** What a layer shows: its markup, each field's value and checked state, each
 * canvas's last bytes, and what holds the focus. */
function seen(container: HTMLElement) {
  const fields = [...container.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>("input, textarea")]
  const focus = document.activeElement
  return {
    html: norm(markup(container)),
    values: fields.map((f) => [f.value, "checked" in f ? f.checked : null]),
    paint: [...container.querySelectorAll("canvas")].map((c) => `${c.width}x${c.height}:${digest(w.shown(c).data)}`),
    focus: focus && container.contains(focus) ? norm(markup(boxed(focus))) : null,
  }
}

type Drive = {
  /** The props, the same for both layers or chosen by layer (a listener,
   * a style, a snippet: what each framework spells its own way). */
  props?: Props | ((layer: Layer["name"]) => Props)
  children?: string
  screen?: ScreenKind
  /** Props set later, named up front for Solid's getters. */
  keys?: string[]
  /** Callbacks recorded, in order, with their arguments. */
  spies?: string[]
  /** A recorded `onUpdateModelValue` is handed back as `modelValue`, as a
   * parent holding the value would. */
  controlled?: boolean
  /** Runs the first frame (the canvases' first paint). */
  frame?: boolean
}

type Act = (el: HTMLElement, m: Mounted, log: unknown[][]) => unknown

/** Mounts each layer as `d` says, runs `act` and returns what each showed
 * after it, with every callback it heard. */
async function drive([solid, svelte]: Twin, d: Drive, act?: Act) {
  return both(layers(solid, svelte), async (layer) => {
    const log: unknown[][] = []
    // the mounted layer, once it is: what a controlled callback sets
    const held: { m?: Mounted } = {}
    const props = { ...(typeof d.props === "function" ? d.props(layer.name) : d.props) }
    for (const name of d.spies ?? [])
      props[name] = (...args: unknown[]) => {
        log.push([name, ...args.map((a) => (a instanceof Event ? a.type : a))])
        if (d.controlled && name === "onUpdateModelValue") void held.m?.set({ modelValue: args[0] })
      }
    const keys = [...new Set([...Object.keys(props), ...(d.keys ?? []), ...(d.controlled ? ["modelValue"] : [])])]
    const mounted = (held.m = await layer.mount({ props, children: d.children, screen: d.screen }, keys))
    await settle()
    if (d.frame) await w.frame(0)
    await settle()
    if (act) {
      await act(mounted.container, mounted, log)
      await settle()
    }
    return { ...seen(mounted.container), log }
  })
}

/** Both layers showed and heard the same, and showed something. */
async function same(t: Twin, d: Drive, act?: Act) {
  const [want, got] = await drive(t, d, act)
  expect(got).toEqual(want)
  expect(got.html.length).toBeGreaterThan(20)
  return got
}

/** A layer's own way of spelling a listener. */
const SOLID_EVENTS: Record<string, string> = {
  click: "onClick",
  input: "onInput",
  keydown: "onKeyDown",
  focus: "onFocus",
}
const on = (layer: Layer["name"], name: string) => (layer === "solid" ? SOLID_EVENTS[name]! : `on${name}`)

/** A listener for each layer that logs `tag` into the run's log. */
function listening(name: string, tag: string, extra: Props = {}) {
  return (layer: Layer["name"]) => {
    const props: Props = { ...extra }
    props[on(layer, name)] = () => order.push(tag)
    return props
  }
}
let order: string[] = []
beforeEach(() => (order = []))

/** A Solid control inside a Solid DitherField, the field's props under `field`. */
function solidInField(Of: unknown): SolidComponent<Props> {
  return (p) => {
    const [own, rest] = splitProps(p, ["field", "of"])
    const fp: Props = {}
    for (const key of ["label", "description", "error", "for"])
      Object.defineProperty(fp, key, { enumerable: true, get: () => (own.field as Props | undefined)?.[key] })
    Object.defineProperty(fp, "children", { get: () => createComponent(Of as SolidComponent<Props>, rest) })
    return createComponent(SolidField as SolidComponent<Props>, fp) as JSX.Element
  }
}
const inField = (solid: unknown, svelte: unknown, field: Props, rest: Props = {}): [Twin, Drive] => [
  twin(solidInField(solid), ControlsInField),
  { props: (layer) => ({ field, ...rest, ...(layer === "svelte" ? { of: svelte } : {}) }), keys: ["field"] },
]

const key = (el: Element | null, key: string, init: KeyboardEventInit = {}) => fireEvent.keyDown(el!, { key, ...init })
const type = (el: Element | null, value: string) => {
  ;(el as HTMLInputElement).value = value
  fireEvent.input(el!)
}
const q = (el: HTMLElement, selector: string) => el.querySelector<HTMLElement>(selector)!
const OPTIONS = [
  { value: "a", label: "Alpha" },
  { value: "b", label: "Beta", disabled: true },
  { value: "c", label: "Gamma" },
]

describe("DitherBadge", () => {
  const t = twin(SolidBadge, Badge)
  it.each<Props>([
    {},
    { color: "orange" },
    { color: "yellow", variant: "dotted" },
    { variant: "hatched", class: "ml-2" },
    { seed: 7 },
  ])("renders as its Solid twin, %o", async (props) => {
    expect((await same(t, { props, children: "New" })).html).toContain("dk-label-fill")
  })

  it("keeps the Bayer fill under a screen, follows a new colour and its box's rows", async () => {
    await same(t, { props: { color: "blue" }, children: "New", screen: "line", keys: ["variant"] }, async (_, m) => {
      await m.set({ color: "yellow", variant: "solid" })
      w.size(28)
      await w.frame(16)
    })
  })
})

describe("DitherButton", () => {
  const t = twin(SolidButton, Button)
  it.each<Props>([
    {},
    { variant: "hatched", color: "green" },
    { seed: 3 },
    { bloom: "high" },
    { loading: true },
    { disabled: true },
    { renderMode: "static", cell: 3 },
    { precompiled: "data:image/png;base64,AAAA" },
    { precompiled: { src: "/key.png", width: 40 }, bloom: "low" },
    { type: "submit", class: "w-full", "aria-label": "Go", "data-kind": "primary" },
  ])("renders as its Solid twin, %o", async (props) => {
    expect((await same(t, { props, children: "Ship" })).html).toContain("<button")
  })

  it("follows new props, and hears a click through the listener handed in", async () => {
    const got = await same(
      t,
      { props: listening("click", "click"), children: "Ship", keys: ["loading", "variant", "bloom"] },
      async (el, m) => {
        await m.set({ loading: true, variant: "dotted", bloom: "aura" })
        w.size(48)
        await w.frame(16)
        await m.set({ loading: false })
        fireEvent.click(q(el, "button"))
      },
    )
    expect(order).toEqual(["click", "click"])
    expect(got.html).toContain("dk-label-fill")
  })
})

describe("DitherToggle", () => {
  const t = twin(SolidToggle, Toggle)
  it.each<Props>([
    { modelValue: false },
    { modelValue: true },
    { modelValue: true, color: "yellow" },
    { modelValue: true, seed: 5 },
    { modelValue: false, disabled: true, "aria-label": "Bold" },
  ])("renders as its Solid twin, %o", async (props) => {
    await same(t, { props, children: "B" })
  })

  it("turns on and off under clicks, its model before the listener handed in", async () => {
    const got = await same(
      t,
      {
        props: (layer) => ({ modelValue: false, ...listening("click", "click")(layer) }),
        spies: ["onUpdateModelValue"],
        controlled: true,
        children: "B",
      },
      (el) => {
        fireEvent.click(q(el, "button"))
        order.push("|")
      },
    )
    expect(got.log).toEqual([["onUpdateModelValue", true]])
    expect(got.html).toContain('aria-pressed="true"')
    expect(order).toEqual(["click", "|", "click", "|"])
  })
})

describe("DitherToggleGroup", () => {
  const t = twin(SolidToggleGroup, ToggleGroup)
  it.each<Props>([
    { options: OPTIONS, modelValue: "a" },
    { options: OPTIONS, modelValue: "c", color: "yellow", class: "w-full" },
    { options: OPTIONS, modelValue: ["a", "c"], type: "multiple" },
  ])("renders as its Solid twin, %o", async (props) => {
    await same(t, { props })
  })

  it("roves past a disabled option under the arrows, and moves the focus", async () => {
    const got = await same(
      t,
      { props: { options: OPTIONS, modelValue: "a" }, spies: ["onUpdateModelValue"], controlled: true },
      async (el) => {
        q(el, "button").focus()
        key(q(el, "[role=radiogroup]"), "ArrowRight")
        await settle()
        key(q(el, "[role=radiogroup]"), "End")
      },
    )
    // End on the last option already chosen asks for nothing.
    expect(got.log).toEqual([["onUpdateModelValue", "c"]])
    expect(got.focus).toContain("Gamma")
  })

  it("adds and removes values when multiple", async () => {
    const got = await same(
      t,
      {
        props: { options: OPTIONS, modelValue: ["a"], type: "multiple" },
        spies: ["onUpdateModelValue"],
        controlled: true,
      },
      async (el) => {
        const [a, , c] = el.querySelectorAll("button")
        fireEvent.click(c!)
        await settle()
        fireEvent.click(a!)
      },
    )
    expect(got.log).toEqual([
      ["onUpdateModelValue", ["a", "c"]],
      ["onUpdateModelValue", ["c"]],
    ])
  })
})

describe("DitherField", () => {
  it.each<Props>([
    { label: "Name" },
    { label: "Name", description: "As on your card" },
    { label: "Name", description: "As on your card", error: "Required" },
    { for: "own-id", label: "Name" },
    {},
  ])("wires its label, help and error to the input inside, %o", async (field) => {
    const [t, d] = inField(SolidInput, Input, field)
    await same(t, { ...d, children: undefined })
  })

  it("renders its children as its Solid twin", async () => {
    await same(twin(SolidField, Field), { props: { label: "Notes", description: "Optional" }, children: "inside" })
  })

  it("follows an error raised and cleared", async () => {
    const [t, d] = inField(SolidTextarea, Textarea, { label: "Bio" })
    const got = await same(t, d, async (_, m) => {
      await m.set({ field: { label: "Bio", error: "Too short" } })
    })
    expect(got.html).toContain('role="alert"')
    expect(got.html).toContain('aria-invalid="true"')
  })
})

describe("DitherInput", () => {
  const t = twin(SolidInput, Input)
  it.each<Props>([
    {},
    { modelValue: "hi", placeholder: "Name" },
    { type: "email", invalid: true },
    { readonly: true, modelValue: "fixed" },
    { disabled: true, id: "own", "aria-describedby": "elsewhere", name: "n" },
  ])("renders as its Solid twin, %o", async (props) => {
    await same(t, { props })
  })

  it("lays an invalid edge over a style handed in", async () => {
    await same(t, {
      props: (layer) => ({
        invalid: true,
        style: layer === "solid" ? { color: "red", width: "4px" } : "color: red; width: 4px",
      }),
    })
  })

  it("hands typing to the model and to the listener handed in", async () => {
    const got = await same(
      t,
      {
        props: listening("input", "input", { modelValue: "" }),
        spies: ["onUpdateModelValue"],
        controlled: true,
        keys: ["invalid"],
      },
      async (el, m) => {
        type(q(el, "input"), "abc")
        await settle()
        await m.set({ invalid: true })
      },
    )
    expect(got.log).toEqual([["onUpdateModelValue", "abc"]])
    expect(got.values).toEqual([["abc", false]])
    expect(order).toEqual(["input", "input"])
  })
})

describe("DitherTextarea", () => {
  const t = twin(SolidTextarea, Textarea)
  it.each<Props>([
    {},
    { modelValue: "Line one", rows: 2, resize: "none" },
    { invalid: true, readonly: true, placeholder: "Notes" },
    { disabled: true, id: "own", class: "h-40" },
  ])("renders as its Solid twin, %o", async (props) => {
    await same(t, { props })
  })

  it("hands typing to the model and to the listener handed in", async () => {
    const got = await same(
      t,
      {
        props: (layer) => ({
          ...listening("input", "input")(layer),
          style: layer === "solid" ? { color: "red" } : "color: red",
        }),
        spies: ["onUpdateModelValue"],
      },
      (el) => type(q(el, "textarea"), "two\nlines"),
    )
    expect(got.log).toEqual([["onUpdateModelValue", "two\nlines"]])
    expect(order).toEqual(["input", "input"])
  })
})

describe("DitherFieldset, DitherForm, InputGroup", () => {
  it("renders a fieldset as its Solid twin", async () => {
    await same(twin(SolidFieldset, Fieldset), { props: { legend: "Shipping" }, children: "fields" })
  })

  it("renders a form as its Solid twin, and submits without the browser's own", async () => {
    let defaults: boolean[] = []
    const got = await same(
      twin(SolidForm, Form),
      { props: { id: "signin", "aria-label": "Sign in" }, children: "fields", spies: ["onSubmit"] },
      (el) => {
        defaults.push(fireEvent.submit(q(el, "form")))
      },
    )
    expect(got.log).toEqual([["onSubmit"]])
    expect(defaults).toEqual([false, false])
    defaults = []
  })

  it("renders an input group's addons as its Solid twin", async () => {
    const addon = (text: string) => (layer: Layer["name"]) => {
      if (layer === "solid") {
        const el = document.createElement("b")
        el.textContent = text
        return el
      }
      return createRawSnippet(() => ({ render: () => `<b>${text}</b>` }))
    }
    const got = await same(twin(SolidInputGroup, InputGroup), {
      props: (layer) => ({ prefix: addon("$")(layer), suffix: addon("USD")(layer), class: "max-w-xs" }),
      children: "amount",
    })
    expect(got.html).toContain("<b>USD</b>")
  })
})

describe("DitherCheckbox", () => {
  const t = twin(SolidCheckbox, Checkbox)
  it.each<Props>([
    { modelValue: false },
    { modelValue: true },
    { modelValue: true, color: "green", seed: 4 },
    { modelValue: false, disabled: true, class: "w-full" },
  ])("renders and paints as its Solid twin, %o", async (props) => {
    const got = await same(t, { props, children: "Agree", frame: true })
    expect(got.paint[0]).toMatch(/^20x20:\d+\//)
  })

  it("paints through a screen, and repaints as a click checks it", async () => {
    const got = await same(
      t,
      {
        props: (layer) => ({ modelValue: false, ...listening("click", "click")(layer) }),
        spies: ["onUpdateModelValue"],
        controlled: true,
        children: "Agree",
        screen: "dot",
        frame: true,
      },
      (el) => fireEvent.click(q(el, "button")),
    )
    expect(got.log).toEqual([["onUpdateModelValue", true]])
    expect(order).toEqual(["click", "click"])
  })

  it("repaints on a new colour", async () => {
    await same(t, { props: { modelValue: true }, children: "Agree", frame: true, keys: ["color"] }, (_, m) =>
      m.set({ color: "red" }),
    )
  })
})

describe("CheckboxCard and DitherCheckboxGroup", () => {
  it.each<Props>([
    {},
    { modelValue: true, label: "Email me", description: "Weekly" },
    { label: "Off", disabled: true, class: "p-4" },
  ])("renders a card as its Solid twin, %o", async (props) => {
    await same(twin(SolidCheckboxCard, CheckboxCard), { props, children: "More", frame: true })
  })

  it("checks a card's box under a click", async () => {
    const got = await same(
      twin(SolidCheckboxCard, CheckboxCard),
      { props: { label: "Email me" }, spies: ["onUpdateModelValue"], frame: true },
      (el) => fireEvent.click(q(el, "button")),
    )
    expect(got.log).toEqual([["onUpdateModelValue", true]])
  })

  it("renders a group, adds and removes values", async () => {
    const got = await same(
      twin(SolidCheckboxGroup, CheckboxGroup),
      {
        props: { options: OPTIONS, modelValue: ["a"], label: "Letters", color: "orange" },
        spies: ["onUpdateModelValue"],
        controlled: true,
        frame: true,
      },
      async (el) => {
        fireEvent.click(el.querySelectorAll("button")[2]!)
        await settle()
        fireEvent.click(el.querySelectorAll("button")[0]!)
      },
    )
    expect(got.log).toEqual([
      ["onUpdateModelValue", ["a", "c"]],
      ["onUpdateModelValue", ["c"]],
    ])
    expect(got.paint).toHaveLength(3)
  })
})

describe("DitherSwitch", () => {
  const t = twin(SolidSwitch, Switch)
  it.each<Props>([
    { modelValue: false, label: "Wi-Fi" },
    { modelValue: true, label: "Wi-Fi", color: "green" },
    { modelValue: true, seed: 11, disabled: true, class: "ml-1" },
  ])("renders and paints as its Solid twin, %o", async (props) => {
    const got = await same(t, { props, frame: true })
    expect(got.paint[0]).toMatch(/^20x10:/)
  })

  it("flips under a click, its model before the listener handed in, and repaints", async () => {
    const got = await same(
      t,
      {
        props: (layer) => ({ modelValue: false, label: "Wi-Fi", ...listening("click", "click")(layer) }),
        spies: ["onUpdateModelValue"],
        controlled: true,
        screen: "cross",
        frame: true,
      },
      (el) => fireEvent.click(q(el, "button")),
    )
    expect(got.log).toEqual([["onUpdateModelValue", true]])
    expect(order).toEqual(["click", "click"])
  })
})

describe("DitherRadioGroup", () => {
  const t = twin(SolidRadioGroup, RadioGroup)
  it.each<Props>([
    { options: OPTIONS, modelValue: "a", label: "Letters" },
    { options: OPTIONS, modelValue: "z", color: "red", class: "gap-1" },
  ])("renders and paints as its Solid twin, %o", async (props) => {
    const got = await same(t, { props, frame: true })
    expect(got.paint).toHaveLength(3)
  })

  it("roves under the arrows, picks under a click, and repaints", async () => {
    const got = await same(
      t,
      { props: { options: OPTIONS, modelValue: "a" }, spies: ["onUpdateModelValue"], controlled: true, frame: true },
      async (el) => {
        el.querySelector("button")!.focus()
        key(q(el, "[role=radiogroup]"), "ArrowDown")
        await settle()
        fireEvent.click(el.querySelectorAll("button")[0]!)
      },
    )
    expect(got.log).toEqual([
      ["onUpdateModelValue", "c"],
      ["onUpdateModelValue", "a"],
    ])
    expect(got.focus).toContain("Gamma")
  })
})

describe("DitherSlider", () => {
  const t = twin(SolidSlider, Slider)
  it.each<Props>([
    { modelValue: 30, label: "Volume" },
    { modelValue: [20, 60], label: "Price", variant: "dotted" },
    { modelValue: 50, ticks: true, step: 10, variant: "hatched", color: "green" },
    { modelValue: 5, min: 0, max: 1000, ticks: true, variant: "solid", seed: 2 },
    { modelValue: 40, disabled: true, class: "w-40" },
  ])("renders and paints as its Solid twin, %o", async (props) => {
    const got = await same(t, { props, frame: true })
    expect(got.paint[0]).toMatch(/^20x3:/)
  })

  it("steps a thumb under its keys and shows its value while focused", async () => {
    const got = await same(
      t,
      {
        props: { modelValue: [20, 60], showValue: true, step: 5 },
        spies: ["onUpdateModelValue"],
        controlled: true,
        frame: true,
      },
      async (el) => {
        const [lo, hi] = el.querySelectorAll<HTMLElement>("[role=slider]")
        lo!.focus()
        fireEvent.focus(lo!)
        key(lo!, "ArrowRight")
        await settle()
        key(hi!, "Home")
        await settle()
        key(lo!, "End")
      },
    )
    expect(got.log).toEqual([
      ["onUpdateModelValue", [25, 60]],
      ["onUpdateModelValue", [25, 25]],
      ["onUpdateModelValue", [25, 25]],
    ])
    expect(got.html).toContain("tabular-nums")
  })

  it("follows a pointer to the nearest thumb, and repaints on a new variant", async () => {
    const got = await same(
      t,
      {
        props: { modelValue: [20, 60], showValue: true },
        spies: ["onUpdateModelValue"],
        controlled: true,
        frame: true,
        keys: ["variant"],
      },
      async (el, m) => {
        const root = el.firstElementChild!
        fireEvent.pointerDown(root, { clientX: 30, pointerId: 1 })
        await settle()
        fireEvent.pointerMove(root, { clientX: 36, pointerId: 1 })
        await settle()
        fireEvent.pointerUp(root, { pointerId: 1 })
        await m.set({ variant: "solid" })
      },
    )
    expect(got.log).toEqual([
      ["onUpdateModelValue", [20, 75]],
      ["onUpdateModelValue", [20, 90]],
    ])
  })
})

describe("DitherNumberField", () => {
  const t = twin(SolidNumberField, NumberField)
  it.each<Props>([
    { modelValue: 5 },
    { modelValue: 0, min: 0, max: 10, label: "Seats" },
    { modelValue: 10, min: 0, max: 10, disabled: true },
  ])("renders as its Solid twin, %o", async (props) => {
    await same(t, { props })
  })

  it("steps under its keys and arrows, commits what is typed on blur, and follows a new value", async () => {
    const got = await same(
      t,
      { props: { modelValue: 4, min: 0, max: 10, step: 2 }, spies: ["onUpdateModelValue"], controlled: true },
      async (el, m) => {
        const input = q(el, "input")
        fireEvent.click(el.querySelectorAll("button")[1]!)
        await settle()
        key(input, "ArrowDown")
        await settle()
        type(input, "7.3")
        fireEvent.blur(input)
        await settle()
        type(input, "nope")
        fireEvent.blur(input)
        await settle()
        await m.set({ modelValue: 2 })
      },
    )
    expect(got.log).toEqual([
      ["onUpdateModelValue", 6],
      ["onUpdateModelValue", 4],
      ["onUpdateModelValue", 8],
    ])
    expect(got.values).toEqual([["2", false]])
  })
})

describe("DitherOtpField", () => {
  const t = twin(SolidOtpField, OtpField)
  it.each<Props>([{}, { length: 4, modelValue: "12" }])("renders as its Solid twin, %o", async (props) => {
    await same(t, { props })
  })

  it("moves on as digits arrive, steps back on Backspace, fills from a paste, and completes", async () => {
    const got = await same(
      t,
      { props: { length: 4 }, spies: ["onUpdateModelValue", "onComplete"], controlled: true },
      async (el) => {
        const boxes = el.querySelectorAll("input")
        type(boxes[0]!, "a7")
        await settle()
        key(boxes[1]!, "Backspace")
        await settle()
        const paste = new Event("paste", { bubbles: true, cancelable: true })
        Object.assign(paste, { clipboardData: { getData: () => "12-34" } })
        boxes[0]!.dispatchEvent(paste)
      },
    )
    expect(got.log).toEqual([
      ["onUpdateModelValue", "7"],
      ["onUpdateModelValue", ""],
      ["onUpdateModelValue", "1234"],
      ["onComplete", "1234"],
    ])
    expect(got.values.map(([v]) => v)).toEqual(["1", "2", "3", "4"])
  })

  it("takes a new value from outside", async () => {
    await same(t, { props: { length: 4, modelValue: "1" } }, (_, m) => m.set({ modelValue: "9876" }))
  })
})

describe("DitherRating", () => {
  const t = twin(SolidRating, Rating)
  it.each<Props>([
    { modelValue: 3 },
    { modelValue: 3.5, readonly: true },
    { modelValue: 2, max: 4, size: 16, color: "blue", seed: 9, label: "Taste" },
  ])("renders and paints as its Solid twin, %o", async (props) => {
    const got = await same(t, { props })
    expect(got.paint[0]).not.toMatch(/none$/)
  })

  it("previews a hover, sets on a press, clears a star pressed twice, and answers its keys", async () => {
    const got = await same(
      t,
      { props: { modelValue: 1 }, spies: ["onUpdateModelValue"], controlled: true, screen: "diagonal" },
      async (el) => {
        const star = q(el, "[role=slider]")
        fireEvent.pointerMove(star, { clientX: 20 })
        await settle()
        fireEvent.pointerDown(star, { clientX: 20 })
        await settle()
        fireEvent.pointerDown(star, { clientX: 20 })
        await settle()
        fireEvent.pointerLeave(star)
        key(star, "End")
        await settle()
        key(star, "ArrowRight")
        key(star, "Home")
      },
    )
    expect(got.log).toEqual([
      ["onUpdateModelValue", 3],
      ["onUpdateModelValue", 2],
      ["onUpdateModelValue", 5],
      ["onUpdateModelValue", 0],
    ])
  })
})

describe("the input family", () => {
  it.each<[string, Twin, Props]>([
    ["EmailInput", twin(SolidEmailInput, EmailInput), {}],
    ["EmailInput", twin(SolidEmailInput, EmailInput), { modelValue: "a@b.c", invalid: true, name: "email" }],
    ["PasswordInput", twin(SolidPasswordInput, PasswordInput), { placeholder: "Secret" }],
    ["PhoneInput", twin(SolidPhoneInput, PhoneInput), { modelValue: "(415) 555", disabled: true }],
    ["CurrencyInput", twin(SolidCurrencyInput, CurrencyInput), { modelValue: "1234.5" }],
    ["CurrencyInput", twin(SolidCurrencyInput, CurrencyInput), { modelValue: "12", prefix: "", locale: "de-DE" }],
    ["HotkeyInput", twin(SolidHotkeyInput, HotkeyInput), {}],
    ["HotkeyInput", twin(SolidHotkeyInput, HotkeyInput), { modelValue: "Ctrl+K", class: "w-40" }],
    ["CodeInput", twin(SolidCodeInput, CodeInput), {}],
    ["CodeInput", twin(SolidCodeInput, CodeInput), { modelValue: "let a = 1", rows: 3, disabled: true }],
  ])("renders %s as its Solid twin, %o", async (_, t, props) => {
    await same(t, { props })
  })

  it("formats a phone number as it is typed", async () => {
    const got = await same(
      twin(SolidPhoneInput, PhoneInput),
      { spies: ["onUpdateModelValue"], controlled: true },
      (el) => type(q(el, "input"), "415555267199"),
    )
    expect(got.log).toEqual([["onUpdateModelValue", "(415) 555-2671"]])
  })

  it("reveals a password", async () => {
    const got = await same(
      twin(SolidPasswordInput, PasswordInput),
      { props: { modelValue: "hunter2" }, spies: ["onUpdateModelValue"] },
      (el) => {
        fireEvent.click(q(el, "button"))
        type(q(el, "input"), "hunter3")
      },
    )
    expect(got.html).toContain('type="text"')
    expect(got.log).toEqual([["onUpdateModelValue", "hunter3"]])
  })

  it("shows money raw while focused, grouped once blurred, and keeps one dot", async () => {
    const got = await same(
      twin(SolidCurrencyInput, CurrencyInput),
      {
        props: listening("focus", "focus", { modelValue: "1234.5" }),
        spies: ["onUpdateModelValue"],
        controlled: true,
      },
      async (el) => {
        const input = q(el, "input")
        fireEvent.focus(input)
        await settle()
        order.push(`raw ${(input as HTMLInputElement).value}`)
        type(input, "12a34.5.67")
        await settle()
        fireEvent.blur(input)
      },
    )
    expect(got.log).toEqual([["onUpdateModelValue", "1234.56"]])
    expect(got.values).toEqual([["1,234.56", false]])
    expect(order).toEqual(["focus", "raw 1234.5", "focus", "raw 1234.5"])
  })

  it("captures a shortcut, clears on Escape, lets Tab go", async () => {
    const got = await same(
      twin(SolidHotkeyInput, HotkeyInput),
      { props: listening("keydown", "key"), spies: ["onUpdateModelValue"], controlled: true },
      async (el) => {
        const input = q(el, "input")
        order.push(String(key(input, "k", { ctrlKey: true, shiftKey: true })))
        key(input, "Shift")
        key(input, "j", { repeat: true })
        await settle()
        order.push(String(key(input, "Tab")))
        key(input, "Escape")
      },
    )
    expect(got.log).toEqual([
      ["onUpdateModelValue", "Ctrl+Shift+K"],
      ["onUpdateModelValue", ""],
    ])
    expect(order.filter((o) => o !== "key")).toEqual(["false", "true", "false", "true"])
  })

  it("indents on Tab, dedents on Shift+Tab, lets go after Escape, submits on Ctrl+Enter", async () => {
    const got = await same(
      twin(SolidCodeInput, CodeInput),
      {
        props: listening("keydown", "key", { modelValue: "a\n  b" }),
        spies: ["onUpdateModelValue", "onSubmit"],
        controlled: true,
      },
      async (el) => {
        const area = q(el, "textarea") as HTMLTextAreaElement
        area.setSelectionRange(1, 1)
        key(area, "Tab")
        await settle()
        area.setSelectionRange(5, 5)
        key(area, "Tab", { shiftKey: true })
        await settle()
        key(area, "Escape")
        order.push(String(key(area, "Tab")))
        key(area, "Enter", { ctrlKey: true })
      },
    )
    expect(got.log).toEqual([["onUpdateModelValue", "a  \n  b"], ["onUpdateModelValue", "a  \nb"], ["onSubmit"]])
    expect(order).toEqual(["key", "key", "key", "key", "true", "key", "key", "key", "key", "key", "true", "key"])
  })
})

describe("InlineEdit", () => {
  const t = twin(SolidInlineEdit, InlineEdit)
  it.each<Props>([{}, { modelValue: "Untitled" }, { modelValue: "Fixed", disabled: true, class: "max-w-40" }])(
    "renders as its Solid twin, %o",
    async (props) => {
      await same(t, { props })
    },
  )

  it("is named by a field's label and its value", async () => {
    const [ft, d] = inField(
      SolidInlineEdit,
      InlineEdit,
      { label: "Title", description: "Shown on the card" },
      {
        modelValue: "Draft",
      },
    )
    expect((await same(ft, d)).html).toContain("aria-labelledby")
  })

  it("edits on a click, commits on Enter and blur, reverts on Escape", async () => {
    const got = await same(
      t,
      { props: { modelValue: "Draft" }, spies: ["onUpdateModelValue", "onSave", "onCancel"], controlled: true },
      async (el) => {
        fireEvent.click(q(el, "button"))
        await settle()
        order.push(String(document.activeElement === q(el, "input")))
        type(q(el, "input"), "Final")
        key(q(el, "input"), "Enter")
        await settle()
        fireEvent.click(q(el, "button"))
        await settle()
        type(q(el, "input"), "Nope")
        key(q(el, "input"), "Escape")
        await settle()
        fireEvent.click(q(el, "button"))
        await settle()
        fireEvent.blur(q(el, "input"))
      },
    )
    expect(got.log).toEqual([["onUpdateModelValue", "Final"], ["onSave", "Final"], ["onCancel"]])
    expect(order).toEqual(["true", "true"])
  })
})

describe("DitherKnob", () => {
  const t = twin(SolidKnob, Knob)
  it.each<Props>([{}, { modelValue: 10, min: 0, max: 20, size: 48, label: "Gain" }, { disabled: true, class: "m-2" }])(
    "renders as its Solid twin, %o",
    async (props) => {
      await same(t, { props })
    },
  )

  it("answers its keys and a vertical drag", async () => {
    const got = await same(
      t,
      { props: { modelValue: 50, step: 5 }, spies: ["onUpdateModelValue"], controlled: true },
      async (el) => {
        const knob = q(el, "[role=slider]")
        key(knob, "PageUp")
        await settle()
        key(knob, "ArrowDown")
        await settle()
        fireEvent.pointerDown(knob, { clientY: 100, button: 0 })
        fireEvent.pointerMove(window, { clientY: 84 })
        await settle()
        fireEvent.pointerUp(window)
        fireEvent.pointerMove(window, { clientY: 0 })
      },
    )
    expect(got.log).toEqual([
      ["onUpdateModelValue", 100],
      ["onUpdateModelValue", 95],
      ["onUpdateModelValue", 100],
    ])
  })
})

describe("ChoiceChips", () => {
  const t = twin(SolidChoiceChips, ChoiceChips)
  it.each<Props>([
    { options: ["S", "M", "L"], modelValue: "M", label: "Size" },
    { options: ["S", "M", "L"], value: ["S", "L"], multiple: true },
    { options: ["S"], disabled: true, class: "mt-2" },
  ])("renders as its Solid twin, %o", async (props) => {
    await same(t, { props })
  })

  it("picks one, or toggles many", async () => {
    const one = await same(
      t,
      { props: { options: ["S", "M", "L"], modelValue: "M" }, spies: ["onUpdateModelValue"], controlled: true },
      (el) => fireEvent.click(el.querySelectorAll("input")[2]!),
    )
    expect(one.log).toEqual([["onUpdateModelValue", "L"]])
    const many = await same(
      t,
      {
        props: { options: ["S", "M", "L"], modelValue: ["S"], multiple: true },
        spies: ["onUpdateModelValue"],
        controlled: true,
      },
      async (el) => {
        fireEvent.click(el.querySelectorAll("input")[1]!)
        await settle()
        fireEvent.click(el.querySelectorAll("input")[0]!)
      },
    )
    expect(many.log).toEqual([
      ["onUpdateModelValue", ["S", "M"]],
      ["onUpdateModelValue", ["M"]],
    ])
  })
})

describe("DitherColorSwatch", () => {
  const t = twin(SolidColorSwatch, ColorSwatch)
  it.each<Props>([
    {},
    { color: "#ff8800", label: "Ember", selected: true, size: 32 },
    { disabled: true, "data-x": "1" },
  ])("renders as its Solid twin, %o", async (props) => {
    await same(t, { props })
  })

  it("selects its colour, before the listener handed in, and follows a new one", async () => {
    const got = await same(
      t,
      { props: listening("click", "click", { color: "teal" }), spies: ["onSelect"], keys: ["selected"] },
      async (el, m) => {
        fireEvent.click(q(el, "button"))
        await m.set({ color: "navy", selected: true })
      },
    )
    expect(got.log).toEqual([["onSelect", "teal"]])
    expect(got.html).toContain("navy")
    expect(order).toEqual(["click", "click"])
  })
})
