// The colour picker's math, framework-free: a hex model read as HSV, a
// point on the saturation/value plane or the hue strip and the keys that
// nudge either, back to hex. Conversions are the palette's own.

import { hexToHsv, hsvToHex } from "./palette"

/** HSV of a picker's hex: h 0–360, s and v 0–1. Only a full six-digit hex
 * is a colour; anything else (a draft being typed) reads as black. */
export function pickerHsv(hex: string): [number, number, number] {
  if (!/^#?[0-9a-f]{6}$/i.test(hex.trim())) return [0, 0, 0]
  const { h, s, v } = hexToHsv(hex.trim())
  return [h, s, v]
}

type Box = { left: number; top: number; width: number; height: number }
const unit = (n: number) => Math.min(1, Math.max(0, n))

/** The colour under a point on the plane: saturation across, value up. */
export function planeHex(hue: number, x: number, y: number, box: Box): string {
  const s = unit((x - box.left) / Math.max(1, box.width))
  const v = 1 - unit((y - box.top) / Math.max(1, box.height))
  return hsvToHex(hue, s, v)
}

/** The colour under a point on the hue strip, at the same s and v. */
export function hueHex([, s, v]: readonly [number, number, number], x: number, box: Box): string {
  return hsvToHex(unit((x - box.left) / Math.max(1, box.width)) * 360, s, v)
}

type Key = Pick<KeyboardEvent, "key" | "shiftKey">

/** The plane's arrows: saturation left and right, value up and down, a
 * hundredth a press (a tenth with Shift); null for any other key. */
export function planeKey(e: Key, [h, s, v]: readonly [number, number, number]): string | null {
  const d = e.shiftKey ? 0.1 : 0.01
  let ns = s
  let nv = v
  if (e.key === "ArrowLeft") ns = s - d
  else if (e.key === "ArrowRight") ns = s + d
  else if (e.key === "ArrowUp") nv = v + d
  else if (e.key === "ArrowDown") nv = v - d
  else return null
  return hsvToHex(h, unit(ns), unit(nv))
}

/** The hue strip's arrows: a degree a press (sixteen with Shift), held in
 * 0–360; null for any other key. */
export function hueKey(e: Key, [h, s, v]: readonly [number, number, number]): string | null {
  const d = 1 + +e.shiftKey * 15
  if (e.key === "ArrowLeft") return hsvToHex(Math.max(0, h - d), s, v)
  if (e.key === "ArrowRight") return hsvToHex(Math.min(360, h + d), s, v)
  return null
}

/** What the hex field hands on as it is typed: the text with its `#`,
 * while it is a hex of up to six digits; null otherwise. */
export function hexDraft(value: string): string | null {
  const cleaned = value.startsWith("#") ? value : `#${value}`
  return /^#[0-9a-f]{0,6}$/i.test(cleaned) ? cleaned : null
}

/** The hue strip's paint. */
export const HUE_STRIP =
  "linear-gradient(to right, #f00 0%, #ff0 17%, #0f0 33%, #0ff 50%, #00f 67%, #f0f 83%, #f00 100%)"

/** The plane's paint over a hue. */
export const planePaint = (hueColor: string): string =>
  `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, transparent), ${hueColor}`
