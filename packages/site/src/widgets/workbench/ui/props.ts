// The props of the workbench's parts that take any (`ui/*.svelte`).
import type { Point } from "@/shared/lib/inspect/geometry"

export type LabelProps = {
  x: number
  y: number
  text: string | number
  /** Paint (`Overlay.css`): `hl` the highlight, `guide` the guide colour,
   * `ring` the guide ink on the ground. */
  tone: "hl" | "guide" | "ring"
  size?: number
  pad?: [number, number]
  align?: "start" | "middle" | "end"
  valign?: "top" | "middle" | "bottom"
  radius?: number
}

/** A comment's pin: a balloon standing on `at`. */
export type PinProps = { at: Point; label: string; class: string }
