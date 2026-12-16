// The arithmetic of the kit's pointer and motion effects, shared by every
// layer that draws them: Antigravity's motes, PixelTransition's dissolve
// order, the Dock's swell, the GooeyMenu's spread and the WheelPicker's
// notches. Framework-free.

import { hash21 } from "./noise"

/** The frames a second Antigravity's rise is measured in: `speed` is px a frame. */
export const MOTE_FPS = 60

/** A mote: its centre and radius, px. */
export type Mote = { x: number; y: number; r: number }

/** Where mote `i` stands `f` frames into the run in a `w` x `h` box: it
 * rises `speed * (0.2 + r * 0.15)` px a frame, drifts and sways, and past
 * the top comes back under the bottom at a new place. A pure function, so
 * any moment prints the same however it was reached. */
export function moteAt(i: number, w: number, h: number, speed: number, f: number): Mote {
  const r = 1 + hash21(i, 1) * 2.5
  const vx = (hash21(i, 2) - 0.5) * 0.3
  const v = speed * (0.2 + r * 0.15)
  const y0 = hash21(i, 3) * h
  const span = h + 2 * r
  // the way travelled from the line it comes back on, in laps of the box
  const p = h + r - y0 + v * f
  const lap = Math.floor(p / span)
  const into = p - lap * span
  const y = h + r - into
  const rising = Math.abs(v) > 1e-9
  const since = lap === 0 || !rising ? f : v > 0 ? into / v : (into - span) / v
  const from = lap === 0 ? y0 : v > 0 ? h + r : -r
  // a sway of 0.3 px a frame along sin(0.03 y), summed over the lap
  const sway = rising
    ? (0.3 / (0.03 * v)) * (Math.cos(0.03 * y) - Math.cos(0.03 * from))
    : 0.3 * Math.sin(0.03 * y) * since
  return { x: hash21(i + 0.5, lap) * w + vx * since + sway, y, r }
}

/** The delays, ms, of a `count`-cell dissolve: each cell's own, fixed, so
 * the order is the same every time (0..300). */
export const dissolveDelays = (count: number): number[] =>
  Array.from({ length: Math.max(1, count) }, (_, i) => {
    const s = Math.sin(i * 43.21) * 1000
    return (s - Math.floor(s)) * 300
  })

/** The pitch between neighbouring dock items' centres, px (a 36px key, a 6px gap). */
const DOCK_PITCH = 42

/** A dock item's swell `places` pitches from the pointer's item: a
 * gaussian of `range` px peaking at `magnify`. */
export const dockScale = (places: number, magnify: number, range: number): number => {
  const d = places * DOCK_PITCH
  return 1 + (magnify - 1) * Math.exp(-(d * d) / (2 * range * range))
}

/** The way a gooey menu opens. */
export type GooDirection = "up" | "down" | "left" | "right"

const GOO_VEC: Record<GooDirection, [number, number]> = {
  up: [0, -1],
  down: [0, 1],
  left: [-1, 0],
  right: [1, 0],
}

/** Item `i`'s transform in a gooey menu: `spacing` px a place along the
 * way it opens, home while it is closed. */
export function gooOffset(i: number, open: boolean, direction: GooDirection, spacing: number): string {
  if (!open) return "translate(0px, 0px)"
  const [vx, vy] = GOO_VEC[direction]
  const d = spacing * (i + 1)
  return `translate(${vx * d}px, ${vy * d}px)`
}

/** A picker wheel's row height, px: one notch of its scroll. */
export const WHEEL_ITEM = 28

/** The notch a wheel of `count` rows stands nearest at `scrollTop`. */
export const wheelIndex = (scrollTop: number, count: number): number =>
  Math.max(0, Math.min(count - 1, Math.round(scrollTop / WHEEL_ITEM)))

/** A wheel's spinbutton keys: the row an arrow (one), PageUp or PageDown
 * (five), Home or End asks for from `index` among `count`, unclamped, or
 * null for any other key. */
export function wheelKey(key: string, index: number, count: number): number | null {
  const step = ({ ArrowUp: -1, ArrowDown: 1, PageUp: -5, PageDown: 5 } as Record<string, number>)[key]
  if (step !== undefined) return index + step
  if (key === "Home") return 0
  if (key === "End") return count - 1
  return null
}
