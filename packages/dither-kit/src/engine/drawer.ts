// A drawer's geometry, shared by every layer: where a bottom sheet's snap
// points stand, how its panel sits back while a drawer opened from it is
// open, and what a swipe let go decides. Framework-free.

import { project, type VelocitySample, velocityFrom } from "./gesture"

export type DrawerSide = "right" | "left" | "bottom"

/** Snap points: 0..1 = fraction of the viewport's height, >1 = px. */
export const resolveSnap = (s: number): number => (s <= 1 ? s * window.innerHeight : s)

/** The axis a drawer on `side` is swiped along. */
export const drawerAxis = (side: DrawerSide): "x" | "y" => (side === "bottom" ? "y" : "x")

/** The sign of a swipe toward dismissal: a left drawer leaves leftward. */
export const dismissSign = (side: DrawerSide): number => (side === "left" ? -1 : 1)

/** The panel's style: pushed back while a child drawer is open, else at
 * rest on its snap (everything below it hidden), else none. */
export function drawerPanelStyle(o: {
  side: DrawerSide
  pushed: boolean
  snaps: readonly number[] | null
  snap: number
}): { transform?: string; filter?: string; height?: string } {
  if (o.pushed) {
    const push = o.side === "bottom" ? "translateY(10px)" : `translateX(${12 * dismissSign(o.side)}px)`
    return { transform: `${push} scale(0.97)`, filter: "brightness(0.75)" }
  }
  if (!o.snaps) return {}
  const max = Math.max(...o.snaps.map(resolveSnap))
  const base = max - resolveSnap(o.snap)
  return { height: `${max}px`, transform: base ? `translateY(${base}px)` : undefined }
}

/** What a swipe let go decides: close, settle on a snap, or stay. Where it
 * would carry the panel decides, momentum projected; on a sheet with snap
 * points, the projected visible height picks the nearest one, and below
 * half the smallest closes it. */
export function drawerRelease(o: {
  side: DrawerSide
  /** Where the swipe started and ended, along the drawer's axis. */
  start: number
  end: number
  samples: VelocitySample[]
  /** The panel's size along its axis. */
  size: number
  snaps: readonly number[] | null
  snap: number
}): "close" | "stay" | { snap: number } {
  const sign = dismissSign(o.side)
  const v = velocityFrom(o.samples) * sign
  const travelled = (o.end - o.start) * sign
  const projected = travelled + project(v)
  if (o.snaps) {
    const visible = resolveSnap(o.snap) - projected
    const smallest = Math.min(...o.snaps.map(resolveSnap))
    if (visible < smallest * 0.5) return "close"
    return {
      snap: o.snaps.reduce((a, b) => (Math.abs(resolveSnap(b) - visible) < Math.abs(resolveSnap(a) - visible) ? b : a)),
    }
  }
  // Velocity sign decides on a flick; projection decides on a slow swipe.
  return travelled > 0 && (v > 500 || (projected > o.size * 0.5 && v > -100)) ? "close" : "stay"
}
