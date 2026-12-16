// The pickers family's props: what a reader imports beside the components
// (`tsc` sees no named export of a `.svelte` file), copied from the Solid
// twins' prop types.

import type { Snippet } from "svelte"
import type { HTMLButtonAttributes, HTMLSelectAttributes } from "svelte/elements"
import type { CascadeNode } from "@dither-ui/kit/engine/pick.ts"
import type { PixelColor } from "@dither-ui/kit/engine/pixel.ts"
import type { DitherInputProps, Option } from "../controls/props"

export type { CascadeNode, Option }

type SelectOwn = {
  options: Option[]
  modelValue: string
  onUpdateModelValue?: (value: string) => void
  placeholder?: string
  color?: PixelColor
  disabled?: boolean
  invalid?: boolean
  class?: string
}

/** `class` sits on the root; everything else a `<button>` takes (listeners,
 * ARIA) reaches the trigger. */
export type DitherSelectProps = SelectOwn & Omit<HTMLButtonAttributes, keyof SelectOwn>

export type DitherComboboxProps = {
  options: Option[]
  modelValue: string
  onUpdateModelValue?: (value: string) => void
  placeholder?: string
  color?: PixelColor
  disabled?: boolean
  class?: string
}

export type DitherAutocompleteProps = {
  suggestions: string[]
  modelValue: string
  placeholder?: string
  disabled?: boolean
  class?: string
  onUpdateModelValue?: (value: string) => void
}

export type CommandItem = { value: string; label: string; group?: string; kbd?: string }

/** Command palette — type to filter, arrows to walk, Enter runs, Escape
 * leaves. Same open/close contract as the dialog; wire your own hotkey:
 * `window.addEventListener("keydown", e => e.metaKey && e.key === "k" && open())`. */
export type DitherCommandProps = {
  /** @docs boolean (onClose asks to leave)
   * @default required */
  open: boolean
  /** @docs { value, label, group?, kbd? }[]
   * @default required */
  items: CommandItem[]
  placeholder?: string
  /** Shown when nothing matches; given as a snippet (of the query), it
   * draws that instead.
   * @docs string (no-match line) | snippet of { query }, drawn in its place */
  empty?: string | Snippet<[{ query: string }]>
  class?: string
  onClose?: () => void
  /** @docs (value), fired before close */
  onSelect?: (value: string) => void
}

export type CascadeSelectProps = {
  /** @docs { value, children? }[] */
  tree?: CascadeNode[]
  /** @docs string[] path (with onUpdateModelValue)
   * @default [] */
  value?: string[]
  /** @docs string[] per level
   * @default Level n */
  placeholders?: string[]
  disabled?: boolean
  class?: string
  onUpdateModelValue?: (value: string[]) => void
}

export type ListBoxProps = {
  options?: string[]
  /** @docs string (with onUpdateModelValue)
   * @default "" */
  value?: string
  disabled?: boolean
  class?: string
  onUpdateModelValue?: (value: string) => void
  /** @docs (value) on commit */
  onSelect?: (value: string) => void
  /** The list's accessible name (passed on to the listbox). */
  "aria-label"?: string
  "aria-labelledby"?: string
}

export type TransferListProps = {
  /** @docs string[] (pool) */
  source?: string[]
  /** @docs string[] (destination)
   * @default [] */
  value?: string[]
  onUpdateModelValue?: (value: string[]) => void
  disabled?: boolean
  /** @default Available */
  sourceLabel?: string
  /** @default Selected */
  targetLabel?: string
  class?: string
}

type LanguageOwn = {
  /** @docs string (BCP 47 tag) */
  modelValue?: string
  /** @docs boolean (first entry) */
  includeDefault?: boolean
  defaultLabel?: string
  disabled?: boolean
  class?: string
  onUpdateModelValue?: (value: string) => void
}

/** Everything a `<select>` takes (listeners, ARIA, an id) reaches the select. */
export type LanguageSelectProps = LanguageOwn & Omit<HTMLSelectAttributes, keyof LanguageOwn>

/** Multi-select as chips + a filterable option list: native checkboxes carry
 * semantics (keyboard for free), the query narrows the pool, selected chips
 * stay visible and individually removable. `value` is the picked set. */
export type MultiSelectProps = {
  /** @default [] */
  options?: string[]
  /** @docs string[] (with onUpdateModelValue)
   * @default [] */
  value?: string[]
  placeholder?: string
  disabled?: boolean
  class?: string
  onUpdateModelValue?: (value: string[]) => void
  /** @docs (query) as you type */
  onSearch?: (query: string) => void
}

/** Tags as chips in one field: Enter or comma commits, Backspace on an empty
 * input pulls the last chip back in, per-chip × removes. Trimmed, case-
 * deduped, `max`-capped (the oldest chip stays put when full). */
export type TagInputProps = {
  /** @docs string[] (with onUpdateModelValue)
   * @default [] */
  modelValue?: string[]
  placeholder?: string
  max?: number
  disabled?: boolean
  class?: string
  onUpdateModelValue?: (value: string[]) => void
}

/** @-mention autocomplete over a textarea: detection is a regex on the text
 * before the caret, the list anchors to the field, Arrow keys pick,
 * Enter/Tab inserts, Escape closes. */
export type MentionInputProps = {
  /** @docs string (with onUpdateModelValue)
   * @default "" */
  modelValue?: string
  options?: string[]
  placeholder?: string
  rows?: number
  disabled?: boolean
  class?: string
  onUpdateModelValue?: (value: string) => void
  /** @docs (handle) on insert */
  onMention?: (value: string) => void
}

/** Repeatable key/value rows — headers, metadata, query params. */
export interface KeyValueRow {
  key: string
  value: string
}

export type KeyValueInputProps = {
  /** @docs { key, value }[] (with onUpdateModelValue)
   * @default [] */
  modelValue?: KeyValueRow[]
  disabled?: boolean
  class?: string
  onUpdateModelValue?: (value: KeyValueRow[]) => void
}

type ScrubOwn = {
  /** @docs number (with onUpdateModelValue) */
  modelValue?: number
  min?: number
  max?: number
  step?: number
  disabled?: boolean
  class?: string
  onUpdateModelValue?: (value: number) => void
}

/** What it does not take itself reaches the input. */
export type ScrubInputProps = ScrubOwn & Omit<DitherInputProps, keyof ScrubOwn>

type SearchOwn = {
  /** @docs string (with onUpdateModelValue)
   * @default "" */
  modelValue?: string
  placeholder?: string
  disabled?: boolean
  class?: string
  onUpdateModelValue?: (value: string) => void
  /** @docs () on clear/Escape */
  onClear?: () => void
}

/** What it does not take itself reaches the input. */
export type SearchInputProps = SearchOwn & Omit<DitherInputProps, keyof SearchOwn>

/** File picker with a visible selection. The model is `File[]`, owned by
 * the parent through `modelValue`. */
export type FileInputProps = {
  /** @docs File[] (with onUpdateModelValue)
   * @default [] */
  modelValue?: File[]
  multiple?: boolean
  /** @docs string (input accept) */
  accept?: string
  disabled?: boolean
  buttonLabel?: string
  class?: string
  onUpdateModelValue?: (value: File[]) => void
  /** @docs (File[]) after pick/remove */
  onChange?: (value: File[]) => void
}

/** HSV color field: a saturation/value plane over the current hue, a hue
 * strip, and a hex readout input. Model is the hex string. */
export type ColorPickerProps = {
  /** @docs string (hex, with onUpdateModelValue) */
  modelValue?: string
  disabled?: boolean
  class?: string
  onUpdateModelValue?: (value: string) => void
}

export type FontPickerProps = {
  /** @docs string (CSS font stack)
   * @default "" */
  modelValue?: string
  onUpdateModelValue?: (value: string) => void
  disabled?: boolean
  class?: string
}

/** Icon picker over the kit's own glyph set. Value = the icon name. */
export type IconPickerProps = {
  /** @docs string (icon name)
   * @default "" */
  modelValue?: string
  /** @docs number (px) */
  size?: number
  /** @docs string (filter) */
  placeholder?: string
  disabled?: boolean
  class?: string
  onUpdateModelValue?: (value: string) => void
}

/** Signature pad: pointer drawing on a canvas, `change` fires the dataURL
 * after every stroke (and on clear). */
export type SignaturePadProps = {
  /** @docs number (canvas) */
  width?: number
  /** @docs number (canvas) */
  height?: number
  placeholder?: string
  disabled?: boolean
  class?: string
  onUpdateModelValue?: (value: string) => void
  /** @docs (dataURL) per stroke */
  onChange?: (value: string) => void
}

/** Month grid calendar, ISO YYYY-MM-DD model. */
export type CalendarProps = {
  /** @docs string (ISO date, with onUpdateModelValue) */
  modelValue?: string
  /** @docs string (ISO) */
  min?: string
  /** @docs string (ISO) */
  max?: string
  disabled?: boolean
  class?: string
  onUpdateModelValue?: (value: string) => void
  onSelect?: (value: string) => void
}

/** Date field + calendar popover. The model stays ISO YYYY-MM-DD. */
export type DatePickerProps = {
  /** @docs string (ISO, with onUpdateModelValue)
   * @default "" */
  modelValue?: string
  placeholder?: string
  /** @docs string (ISO) */
  min?: string
  /** @docs string (ISO) */
  max?: string
  disabled?: boolean
  class?: string
  onUpdateModelValue?: (value: string) => void
  /** @docs (ISO) when picked */
  onSelect?: (value: string) => void
}

export type MonthPickerProps = {
  /** @docs string (YYYY-MM, with onUpdateModelValue) */
  modelValue?: string
  onUpdateModelValue?: (value: string) => void
  disabled?: boolean
  class?: string
}
