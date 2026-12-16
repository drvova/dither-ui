// The kit's pixel routines, run in WebAssembly compiled from Odin
// (`odin/dither.odin`, built into `dither-wasm.ts` by `odin/build.mjs`).
// This module is their one door: it lays the caller's pixels into the
// module's memory, runs the routine there and copies the result back, so a
// caller hands typed arrays and never sees the memory. The module is a few
// KB with no imports, compiled synchronously on first use (the size every
// engine allows on the main thread), so a caller in a frame loop or a
// server render calls it as it would a function.

import { DITHER_WASM } from "./dither-wasm"
import type { Rgb } from "./palette"
import type { RasterBuffer } from "./raster"

type Exports = {
  memory: WebAssembly.Memory
  dither_image(data: number, cols: number, rows: number, screen: number, fade: number, cell: number): void
  dither_shader(
    src: number,
    dst: number,
    cols: number,
    rows: number,
    screen: number,
    dither: number,
    levels: number,
    hasMono: number,
    mono: number,
    shade: number,
    palette: number,
    bands: number,
  ): void
}

let exportsOf: Exports | null = null
/** Where the module's own memory ends: what follows is the caller's. */
let base = 0

function wasm(): Exports {
  if (exportsOf) return exportsOf
  const bytes = Uint8Array.from(atob(DITHER_WASM), (c) => c.charCodeAt(0))
  exportsOf = new WebAssembly.Instance(new WebAssembly.Module(bytes)).exports as unknown as Exports
  base = exportsOf.memory.buffer.byteLength
  return exportsOf
}

/** The module's memory, grown to hold `bytes` past its own. */
function reserve(w: Exports, bytes: number): ArrayBuffer {
  const need = base + bytes - w.memory.buffer.byteLength
  if (need > 0) w.memory.grow(Math.ceil(need / 65536))
  return w.memory.buffer
}

/** A layout of the caller's arrays in the module's memory, each at an
 * 8-byte boundary so an f64 array reads aligned. */
function layout(sizes: number[]): { at: number[]; total: number } {
  const at: number[] = []
  let end = base
  for (const size of sizes) {
    at.push(end)
    end += Math.ceil(size / 8) * 8
  }
  return { at, total: end - base }
}

/** A 4x4 threshold matrix as the module reads it: 16 f64, row-major. */
function putScreen(memory: ArrayBuffer, at: number, matrix: readonly (readonly number[])[]): void {
  const view = new Float64Array(memory, at, 16)
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) view[y * 4 + x] = matrix[y][x]
}

function putRgbs(memory: ArrayBuffer, at: number, colors: readonly Rgb[]): void {
  const view = new Float64Array(memory, at, colors.length * 3)
  colors.forEach((c, i) => view.set([c[0], c[1], c[2]], i * 3))
}

/** An image's pixels ordered-dithered in place (`DitherImage`): each cell
 * keeps its hue, lit where its luma clears the matrix and dimmed where it
 * does not; within `fade` css px of an edge (`cell` px a cell) it darkens
 * and drops out through the same matrix. */
export function ditherImagePixels(
  data: Uint8ClampedArray,
  cols: number,
  rows: number,
  matrix: readonly (readonly number[])[],
  fade: number,
  cell: number,
): void {
  const w = wasm()
  const { at, total } = layout([data.length, 16 * 8])
  const memory = reserve(w, total)
  new Uint8Array(memory, at[0], data.length).set(data)
  putScreen(memory, at[1], matrix)
  w.dither_image(at[0], cols, rows, at[1], fade, cell)
  data.set(new Uint8Array(w.memory.buffer, at[0], data.length))
}

/** How a GL readback is dithered (`ditherShaderPixels`). */
export type ShaderDither = {
  /** 4x4 Bayer thresholds (seeded or default). */
  matrix: number[][]
  /** 0 smooth → 1 fully quantized. */
  dither: number
  /** Colour levels per channel when not mono (2 = 1-bit, the 8-colour look). */
  levels: number
  /** Tint for the 1-bit luminance mode; null keeps the shader's colours. */
  mono: Rgb | null
  /** Mono: alpha floor of the unlit cells, 0-1. */
  shade: number
  /** A palette ramp, dark to light: luminance picks the band, the Bayer
   * cell dithers between bands (wins over mono and levels). */
  palette?: Rgb[] | null
}

/**
 * GL readback (RGBA, rows bottom-up) → the raster, ordered-dithered. Colour
 * mode quantizes each channel to `levels` through the Bayer cell; mono mode
 * thresholds luminance and paints the tint, unlit cells at `shade` alpha; a
 * palette dithers luminance across its bands. The shader's own alpha
 * carries through.
 */
export function ditherShaderPixels(src: Uint8Array, buffer: RasterBuffer, p: ShaderDither): void {
  const w = wasm()
  const n = buffer.width * buffer.height * 4
  const palette = p.palette && p.palette.length >= 2 ? p.palette : []
  const { at, total } = layout([n, n, 16 * 8, 3 * 8, palette.length * 3 * 8])
  const memory = reserve(w, total)
  new Uint8Array(memory, at[0], n).set(src.subarray(0, n))
  putScreen(memory, at[2], p.matrix)
  if (p.mono) putRgbs(memory, at[3], [p.mono])
  putRgbs(memory, at[4], palette)
  w.dither_shader(
    at[0],
    at[1],
    buffer.width,
    buffer.height,
    at[2],
    p.dither,
    p.levels,
    p.mono ? 1 : 0,
    at[3],
    p.shade,
    at[4],
    palette.length,
  )
  buffer.data.set(new Uint8Array(w.memory.buffer, at[1], n))
}
