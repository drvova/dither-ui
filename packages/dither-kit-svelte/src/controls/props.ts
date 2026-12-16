// The controls family's props: what a reader imports beside the components
// (`tsc` sees no named export of a `.svelte` file).

import type { Snippet } from "svelte"
import type {
  HTMLButtonAttributes,
  HTMLFormAttributes,
  HTMLInputAttributes,
  HTMLTextareaAttributes,
} from "svelte/elements"
import type { LabelVariant } from "@dither-ui/kit/engine/label-fill.ts"
import type { PixelBloomInput, PixelColor } from "@dither-ui/kit/engine/pixel.ts"
import type { DitherRenderMode, PrecompiledDither } from "@dither-ui/kit/engine/precompile.ts"

export type { DitherRenderMode, PrecompiledDither }

/** One choice of a select, a radio group, a toggle group or a checkbox group. */
export type Option = { value: string; label: string; disabled?: boolean }

export type BadgeVariant = LabelVariant

export type DitherBadgeProps = {
  /** @default "blue" */
  color?: PixelColor
  /** @docs "gradient" | "solid" | "dotted" | "hatched"
   * @default "gradient" */
  variant?: BadgeVariant
  seed?: number
  class?: string
  /** @docs content */
  children?: Snippet
}

export type ButtonVariant = "gradient" | "dotted" | "hatched" | "solid"

type ButtonOwn = {
  /** @default seed / blue */
  color?: PixelColor
  /** @default seed / gradient */
  variant?: ButtonVariant
  /** @docs "off" | "low" | "high" | "aura" | object | number
   * @default seed / off */
  bloom?: PixelBloomInput
  /** CSS px per dither cell: chunkiness.
   * @docs number (px)
   * @default seed / 2 */
  cell?: number
  /** @default undefined */
  seed?: number
  type?: "button" | "submit" | "reset"
  loading?: boolean
  disabled?: boolean
  /** @default undefined */
  class?: string
  /** `"static"` holds the fill at rest: no hover or press. */
  renderMode?: DitherRenderMode
  /** @docs string | { src: string; width?: number; height?: number }
   * @default undefined */
  precompiled?: PrecompiledDither
  children?: Snippet
}

/** Everything a `<button>` takes (listeners, ARIA) reaches the button. */
export type DitherButtonProps = ButtonOwn & Omit<HTMLButtonAttributes, keyof ButtonOwn>

type ToggleOwn = {
  modelValue: boolean
  onUpdateModelValue?: (value: boolean) => void
  /** @default "blue" */
  color?: PixelColor
  seed?: number
  disabled?: boolean
  class?: string
  children?: Snippet
}

/** Everything a `<button>` takes (listeners, ARIA) reaches the button. */
export type DitherToggleProps = ToggleOwn & Omit<HTMLButtonAttributes, keyof ToggleOwn>

export type DitherToggleGroupProps = {
  options: Option[]
  modelValue: string | string[]
  onUpdateModelValue?: (value: string | string[]) => void
  type?: "single" | "multiple"
  color?: PixelColor
  class?: string
}

export type DitherFieldProps = {
  label?: string
  description?: string
  error?: string
  for?: string
  /** @docs content */
  children?: Snippet
}

type InputOwn = {
  modelValue?: string
  /** @default "text" */
  type?: string
  placeholder?: string
  disabled?: boolean
  /** @default false */
  readonly?: boolean
  /** @default false */
  invalid?: boolean
  class?: string
  style?: string
  onUpdateModelValue?: (value: string) => void
}

/** Everything an `<input>` takes (listeners, ARIA, an id) reaches the input. */
export type DitherInputProps = InputOwn & Omit<HTMLInputAttributes, keyof InputOwn>

type TextareaOwn = {
  modelValue?: string
  placeholder?: string
  rows?: number
  /** @default "vertical" */
  resize?: "none" | "vertical" | "horizontal" | "both"
  disabled?: boolean
  /** @default false */
  readonly?: boolean
  /** @default false */
  invalid?: boolean
  class?: string
  style?: string
  onUpdateModelValue?: (value: string) => void
}

/** Everything a `<textarea>` takes (listeners, ARIA) reaches the textarea. */
export type DitherTextareaProps = TextareaOwn & Omit<HTMLTextareaAttributes, keyof TextareaOwn>

export type DitherFieldsetProps = {
  legend: string
  /** @docs content */
  children?: Snippet
}

type FormOwn = { onSubmit?: () => void; children?: Snippet }

/** Everything a `<form>` takes (attributes, listeners, ARIA) reaches the form. */
export type DitherFormProps = FormOwn & Omit<HTMLFormAttributes, keyof FormOwn>

/** Addon slots around a control — prefix/suffix text, icons or buttons in
 * one bordered group. The inner control drops its own chrome (the docs
 * snippet shows the exact class set); the group owns the border and the
 * focus-within ring. */
export type InputGroupProps = {
  class?: string
  prefix?: Snippet
  suffix?: Snippet
  children?: Snippet
}

type CheckboxOwn = {
  modelValue: boolean
  onUpdateModelValue?: (value: boolean) => void
  /** @default "blue" */
  color?: PixelColor
  seed?: number
  disabled?: boolean
  class?: string
  children?: Snippet
}

/** Everything a `<button>` takes (listeners, ARIA) reaches the button. */
export type DitherCheckboxProps = CheckboxOwn & Omit<HTMLButtonAttributes, keyof CheckboxOwn>

export type CheckboxCardProps = {
  /** @docs boolean (with onUpdateModelValue)
   * @default false */
  modelValue?: boolean
  label?: string
  /** @default "" */
  description?: string
  onUpdateModelValue?: (value: boolean) => void
  disabled?: boolean
  class?: string
  /** @docs content */
  children?: Snippet
}

export type DitherCheckboxGroupProps = {
  options: Option[]
  modelValue: string[]
  onUpdateModelValue?: (value: string[]) => void
  color?: PixelColor
  label?: string
  class?: string
}

type SwitchOwn = {
  modelValue: boolean
  /** Accessible name — required for screen readers, the control has no text. */
  label?: string
  /** @default "blue" */
  color?: PixelColor
  seed?: number
  disabled?: boolean
  class?: string
  onUpdateModelValue?: (value: boolean) => void
}

/** Everything a `<button>` takes (listeners, ARIA) reaches the button. */
export type DitherSwitchProps = SwitchOwn & Omit<HTMLButtonAttributes, keyof SwitchOwn | "children">

export type DitherRadioGroupProps = {
  options: Option[]
  modelValue: string
  onUpdateModelValue?: (value: string) => void
  color?: PixelColor
  label?: string
  class?: string
}

import type { SliderVariant } from "@dither-ui/kit/engine/control-paint.ts"

export type { SliderVariant }

export type DitherSliderProps = {
  /** A number, or a [lo, hi] pair for a range slider.
   * @docs number | [number, number] (array = range) */
  modelValue: number | [number, number]
  onUpdateModelValue?: (value: number | [number, number]) => void
  /** Accessible name for the thumb(s). */
  label?: string
  min?: number
  max?: number
  step?: number
  /** Fill texture — same vocabulary as the charts.
   * @default "gradient" */
  variant?: SliderVariant
  /** Paint tick columns at each step (or 10 divisions when steps are dense).
   * @docs boolean (tick columns at steps if ≤25, else tenths) */
  ticks?: boolean
  /** Show a value bubble above the thumb while dragging or focused.
   * @docs boolean (bubble while dragging or focused) */
  showValue?: boolean
  /** @default "blue" */
  color?: PixelColor
  disabled?: boolean
  seed?: number
  class?: string
}

export type DitherNumberFieldProps = {
  modelValue: number
  onUpdateModelValue?: (value: number) => void
  min?: number
  max?: number
  step?: number
  /** The input's accessible name. */
  label?: string
  disabled?: boolean
}

export type DitherOtpFieldProps = {
  length?: number
  modelValue?: string
  onUpdateModelValue?: (value: string) => void
  onComplete?: (code: string) => void
}

export type DitherRatingProps = {
  /** @docs number (with onUpdateModelValue) */
  modelValue?: number
  onUpdateModelValue?: (value: number) => void
  max?: number
  color?: PixelColor
  /** @docs number (px per star) */
  size?: number
  /** @docs boolean (fractions allowed) */
  readonly?: boolean
  /** @docs string (accessible name) */
  label?: string
  /** @docs number (star tilt + scatter)
   * @default clean */
  seed?: number
}

/** Email field with the mobile keyboard and autofill contract baked in:
 * type=email, inputmode=email, autocomplete=email — the three things a bare
 * text input gets wrong. */
type EmailOwn = {
  /** @docs string (with onUpdateModelValue)
   * @default "" */
  modelValue?: string
  placeholder?: string
  autocomplete?: HTMLInputAttributes["autocomplete"]
  disabled?: boolean
  invalid?: boolean
  class?: string
  onUpdateModelValue?: (value: string) => void
}

/** What it does not take itself reaches the input. */
export type EmailInputProps = EmailOwn & Omit<DitherInputProps, keyof EmailOwn>

/** Password field with a reveal toggle: type flips text/password, the button
 * carries the accessible name and never submits (type=button). */
type PasswordOwn = {
  /** @docs string (with onUpdateModelValue)
   * @default "" */
  modelValue?: string
  placeholder?: string
  disabled?: boolean
  /** @default false */
  invalid?: boolean
  class?: string
  onUpdateModelValue?: (value: string) => void
}

/** What it does not take itself reaches the input. */
export type PasswordInputProps = PasswordOwn & Omit<DitherInputProps, keyof PasswordOwn>

/** Phone field: digits normalized into the (415) 555-2671 shape as you type
 * (10-digit NANP input), tel keyboard on mobile. The model is always the
 * formatted string; caret editing is end-anchored by design. */
type PhoneOwn = {
  /** @docs string (with onUpdateModelValue, formatted)
   * @default "" */
  modelValue?: string
  placeholder?: string
  autocomplete?: HTMLInputAttributes["autocomplete"]
  disabled?: boolean
  class?: string
  onUpdateModelValue?: (value: string) => void
}

/** What it does not take itself reaches the input. */
export type PhoneInputProps = PhoneOwn & Omit<DitherInputProps, keyof PhoneOwn>

/** Money entry: the model stays a plain decimal string ("1234.56"), the
 * DISPLAY groups thousands while blurred and shows raw digits while focused
 * so the caret and typing stay predictable. One dot, digits only. */
type CurrencyOwn = {
  /** @docs string (with onUpdateModelValue, digits[.digits])
   * @default "" */
  modelValue?: string
  placeholder?: string
  prefix?: string
  locale?: string
  disabled?: boolean
  invalid?: boolean
  class?: string
  onUpdateModelValue?: (value: string) => void
}

/** What it does not take itself reaches the input. */
export type CurrencyInputProps = CurrencyOwn & Omit<DitherInputProps, keyof CurrencyOwn>

/** Shortcut capture: the field listens, modifiers hold until a non-modifier
 * arrives, Escape clears, Tab and Shift+Tab move focus on as anywhere (a
 * bare Tab is never a shortcut: taking it would trap the keyboard). Value shape: `Ctrl+Shift+K` (order Ctrl, Alt,
 * Shift, Meta + normalized key). Repeat keys are ignored so holding a combo
 * doesn't re-fire. */
type HotkeyOwn = {
  /** @docs string (with onUpdateModelValue)
   * @default "" */
  modelValue?: string
  placeholder?: string
  disabled?: boolean
  class?: string
  onUpdateModelValue?: (value: string) => void
}

/** What it does not take itself reaches the input. */
export type HotkeyInputProps = HotkeyOwn & Omit<DitherInputProps, keyof HotkeyOwn>

type CodeOwn = {
  /** @docs string (with onUpdateModelValue)
   * @default "" */
  modelValue?: string
  placeholder?: string
  rows?: number
  disabled?: boolean
  class?: string
  onUpdateModelValue?: (value: string) => void
  /** @docs Ctrl/Cmd + Enter */
  onSubmit?: () => void
}

/** Everything else the textarea takes (listeners, ARIA) reaches it. */
export type CodeInputProps = CodeOwn & Omit<DitherTextareaProps, keyof CodeOwn>

/** Click-to-edit text: view mode is a button (keyboard reachable; in a
 * DitherField it is what the label points at, named by the label and its
 * value), edit mode is a focus-selected input. Enter or blur commits (only when the value
 * actually changed), Escape reverts — the revert flag suppresses the blur
 * commit that would otherwise fire as the input unmounts. */
export type InlineEditProps = {
  /** @docs string (with onUpdateModelValue)
   * @default "" */
  modelValue?: string
  placeholder?: string
  disabled?: boolean
  class?: string
  onUpdateModelValue?: (value: string) => void
  /** @docs (value) */
  onSave?: (value: string) => void
  /** @docs () */
  onCancel?: () => void
}

export type KnobProps = {
  /** @docs number (with onUpdateModelValue) */
  modelValue?: number
  onUpdateModelValue?: (value: number) => void
  min?: number
  max?: number
  step?: number
  /** @docs number (px) */
  size?: number
  disabled?: boolean
  /** What it sets: its accessible name.
   * @docs string (its accessible name) */
  label?: string
  class?: string
}

export type ChoiceChipsProps = {
  /** @docs string (names the group, shown over the chips)
   * @default "" */
  label?: string
  options?: string[]
  /** The choice; `value` is the older name, still read.
   * @docs string | string[] (with onUpdateModelValue; `value` still read)
   * @default "" / [] */
  modelValue?: string | string[]
  value?: string | string[]
  /** @docs boolean (checkbox mode)
   * @default false */
  multiple?: boolean
  disabled?: boolean
  class?: string
  onUpdateModelValue?: (value: string | string[]) => void
}

type SwatchOwn = {
  /** @docs string (css color) */
  color?: string
  /** @docs string (aria name)
   * @default the color */
  label?: string
  /** @docs boolean (ring)
   * @default false */
  selected?: boolean
  /** @docs number (px) */
  size?: number
  disabled?: boolean
  class?: string
  onSelect?: (color: string) => void
}

/** Everything a `<button>` takes (listeners, ARIA) reaches the button. */
export type ColorSwatchProps = SwatchOwn & Omit<HTMLButtonAttributes, keyof SwatchOwn>
