/** Gesture math for swipeable surfaces (drawers, sheets).
 * Both formulas follow Apple's "Designing Fluid Interfaces" sample code. */

/** Project where a flick would land: momentum, not the release point. */
export function project(velocity: number, decelerationRate = 0.998): number {
  return ((velocity / 1000) * decelerationRate) / (1 - decelerationRate)
}

/** Progressive resistance past a boundary — real things slow before they stop. */
export function rubberband(overshoot: number, dimension: number, constant = 0.55): number {
  return (overshoot * dimension * constant) / (dimension + constant * Math.abs(overshoot))
}

export type VelocitySample = { t: number; p: number }

/** Velocity in px/s from a short pointer-move history. */
export function velocityFrom(samples: VelocitySample[]): number {
  if (samples.length < 2) return 0
  const a = samples[0]
  const b = samples[samples.length - 1]
  const dt = (b.t - a.t) / 1000
  return dt > 0 ? (b.p - a.p) / dt : 0
}

/** A pan-and-zoom view: its offset, px, and its scale. */
export type ZoomView = { x: number; y: number; zoom: number }

/** The view after a wheel turn of `deltaY` at `cx, cy` (px from the
 * surface's corner): the scale moves exponentially, held to `min..max`,
 * anchored to the cursor so the world point under it stays put. */
export function wheelZoom(view: ZoomView, cx: number, cy: number, deltaY: number, min: number, max: number): ZoomView {
  const zoom = Math.min(max, Math.max(min, view.zoom * Math.exp(-deltaY * 0.0015)))
  const k = zoom / view.zoom
  return { x: cx - (cx - view.x) * k, y: cy - (cy - view.y) * k, zoom }
}

/** Keep a pointer sample in a short history: the last six moves, what
 * `velocityFrom` reads at release. */
export function pushSample(samples: VelocitySample[], t: number, p: number): void {
  samples.push({ t, p })
  if (samples.length > 6) samples.shift()
}

/** The axis a pull is held to: `x` and `y` drop the other, `both` keeps it. */
export type PullAxis = "x" | "y" | "both"

/** A pull's offset held to its axis. */
export function axisPull(x: number, y: number, axis: PullAxis): [number, number] {
  if (axis === "x") return [x, 0]
  if (axis === "y") return [0, y]
  return [x, y]
}

/** A pull's offset tracked 1:1 to half past `threshold`, rubber-banded past that. */
export function softPull(v: number, threshold: number): number {
  const limit = threshold * 1.5
  return Math.abs(v) > limit ? Math.sign(v) * (limit + rubberband(Math.abs(v) - limit, limit)) : v
}

/** A slide thumb's place for a drag of `raw` px along a `travel` px track:
 * held at the end, rubber-banded back past the start. */
export function slidePull(raw: number, travel: number): number {
  return raw < 0 ? -rubberband(-raw, 48) : Math.min(raw, travel)
}

/** Whether a slide let go at `x` confirms: at the end, or flicked so its
 * momentum would carry it there. */
export function slideConfirms(x: number, travel: number, samples: VelocitySample[]): boolean {
  return x >= travel - 2 || x + project(velocityFrom(samples)) >= travel
}

/** The way a swiped card flies, let go `dx` px from where it was taken in
 * a `width` px deck: where its momentum would carry it, past half the
 * width; else null, it stays. */
export function swipeAway(dx: number, samples: VelocitySample[], width: number): "left" | "right" | null {
  const destination = dx + project(velocityFrom(samples))
  if (Math.abs(destination) <= width * 0.5) return null
  return destination < 0 ? "left" : "right"
}
