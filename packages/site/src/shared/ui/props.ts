// The shared parts' props, where a page imports them (`tsc` sees no named
// export of a `.svelte` file).
import type { HTMLAttributes, HTMLLabelAttributes, SVGAttributes } from "svelte/elements"
import type { BezierPoints, BloomInput, DitherColor, VariantInput } from "@dither-ui/kit/engine"
import type { MarkId } from "./marks"
import type { MascotPose } from "./mascot"

type Svg = SVGAttributes<SVGSVGElement>

/** The brand mark, `size` px square; given `cells`, another mark on the
 * same 7x7 grid (the close mark), a cell `core` in the ember. */
export type BrandMarkProps = {
  size: number
  cells?: readonly { x: number; y: number; core?: boolean }[]
} & Omit<Svg, "width" | "height">

/** A tool's mark in currentColor, `size` px (14 by default). */
export type ToolMarkProps = { id: MarkId; size?: number; class?: string } & Omit<Svg, "id" | "class">

/** The mascot, `size` px tall, in a pose; `alive` blinks now and then. */
export type MascotProps = { size: number; pose?: MascotPose; alive?: boolean; class?: string } & Omit<Svg, "class">

/** The mascot at the wheel, `size` px tall; its wheels turn while `driving`. */
export type MascotCarProps = { size: number; driving?: boolean; class?: string } & Omit<Svg, "class">

type Div = HTMLAttributes<HTMLDivElement>

/** A controlled field: its value and the one way it says a new one. */
type Model<T> = { modelValue: T; onUpdateModelValue?: (value: T) => void; class?: string }

/** One choice among a few, as pressed keys; `labels` names an option where
 * its value is not how a reader writes it (a styling system's proper
 * name), an unnamed option shows its value. */
export type SegmentedProps<T extends string | number> = Model<T> & {
  options: readonly T[]
  label?: string
  labels?: Partial<Record<string, string>>
} & Omit<Div, "class">

/** A labelled checkbox. */
export type ToggleProps = Model<boolean> & { label: string } & Omit<HTMLLabelAttributes, "class">

/** A labelled number, held to `min`..`max`, with a unit after it. */
export type NumberFieldProps = Model<number> & {
  label: string
  min?: number
  max?: number
  step?: number
  unit?: string
} & Omit<HTMLLabelAttributes, "class">

/** A kit colour or a custom one, picked on a saturation square and a hue. */
export type ColorFieldProps = Model<DitherColor | string> & Omit<Div, "class">

/** A cubic bezier, its two handles dragged or typed, or a preset. */
export type BezierEditorProps = Model<BezierPoints> & Omit<Div, "class">

/** A fill's texture: a preset variant or a custom one. */
export type TextureFieldProps = Model<VariantInput> & Omit<Div, "class">

/** A bloom: a preset level or a custom one. */
export type BloomFieldProps = Model<BloomInput> & Omit<Div, "class">

/** Code to read and copy. */
export type CodeBlockProps = { code: string; class?: string } & Omit<Div, "class">

/** One row of a context menu: an action, or a divider. */
export type MenuItem = {
  label?: string
  onClick?: () => void
  danger?: boolean
  disabled?: boolean
  divider?: boolean
}

/** A menu opened at a point (moved in to stay on screen). */
export type ContextMenuProps = { x: number; y: number; items: MenuItem[]; onClose?: () => void }
