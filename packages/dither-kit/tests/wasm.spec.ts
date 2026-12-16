// The Odin routines (`odin/dither.odin`, run through `src/engine/wasm.ts`)
// against the TypeScript they replaced, kept here frozen as the oracle: the
// same images and settings must give the same bytes. And the compiled module
// must be built from the source beside it.
import { createHash } from "node:crypto"
import { readFileSync } from "node:fs"
import { describe, expect, it } from "rstack/test"
import { DITHER_WASM_SOURCE } from "../src/engine/dither-wasm"
import { sampleRgbGradient, type Rgb } from "../src/engine/palette"
import { clamp01, screenMatrix, SCREEN_KINDS } from "../src/engine/pixel"
import { createRasterBuffer, type RasterBuffer } from "../src/engine/raster"
import { ditherImagePixels, ditherShaderPixels, type ShaderDither } from "../src/engine/wasm"

/** The DitherImage loop as it stood in TypeScript. */
function oracleImage(d: Uint8ClampedArray, cols: number, rows: number, matrix: number[][], fade: number, cell: number) {
  const f = Math.max(1, Math.round(fade / cell))
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const i = (y * cols + x) * 4
      const t = matrix[y & 3][x & 3]
      let e = 1
      if (fade > 0) {
        e = Math.min(Math.min(x, cols - 1 - x, y, rows - 1 - y) / f, 1)
        if (e < 1 && e * e <= t) {
          d[i + 3] = 0
          continue
        }
      }
      const luma = (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) / 255
      const k = (luma > t ? 1 : 0.45) * (0.25 + 0.75 * e)
      d[i] = Math.round(d[i] * k)
      d[i + 1] = Math.round(d[i + 1] * k)
      d[i + 2] = Math.round(d[i + 2] * k)
    }
  }
}

/** `ditherShaderPixels` as it stood in TypeScript. */
function oracleShader(src: Uint8Array, buffer: RasterBuffer, p: ShaderDither): void {
  const cols = buffer.width
  const rows = buffer.height
  const data = buffer.data
  const d = clamp01(p.dither)
  const steps = Math.max(1, Math.round(p.levels) - 1)
  const shade = clamp01(p.shade)
  const mono = p.mono
  const palette = p.palette && p.palette.length >= 2 ? p.palette : null
  const bands = palette ? palette.length : 0
  const smooth: [number, number, number] = [0, 0, 0]
  for (let y = 0; y < rows; y++) {
    const srow = (rows - 1 - y) * cols
    const my = p.matrix[y & 3]
    for (let x = 0; x < cols; x++) {
      const s = (srow + x) * 4
      const o = (y * cols + x) * 4
      const th = my[x & 3]
      const a = src[s + 3]
      if (palette) {
        const lum = (0.2126 * src[s] + 0.7152 * src[s + 1] + 0.0722 * src[s + 2]) / 255
        const col = palette[Math.min(bands - 1, Math.floor(lum * (bands - 1) + th))]
        if (d < 1) {
          sampleRgbGradient(palette, lum, smooth)
          data[o] = Math.round(smooth[0] * (1 - d) + col[0] * d)
          data[o + 1] = Math.round(smooth[1] * (1 - d) + col[1] * d)
          data[o + 2] = Math.round(smooth[2] * (1 - d) + col[2] * d)
        } else {
          data[o] = col[0]
          data[o + 1] = col[1]
          data[o + 2] = col[2]
        }
        data[o + 3] = a
        continue
      }
      if (mono) {
        const lum = (0.2126 * src[s] + 0.7152 * src[s + 1] + 0.0722 * src[s + 2]) / 255
        const q = lum + th >= 1 ? 1 : 0
        const v = lum * (1 - d) + q * d
        data[o] = mono[0]
        data[o + 1] = mono[1]
        data[o + 2] = mono[2]
        data[o + 3] = Math.round((shade + (1 - shade) * v) * a)
        continue
      }
      for (let c = 0; c < 3; c++) {
        const v = src[s + c] / 255
        const q = Math.floor(v * steps + th) / steps
        data[o + c] = Math.round((v * (1 - d) + q * d) * 255)
      }
      data[o + 3] = a
    }
  }
}

/** A deterministic test image: noise, a gradient and the extremes (0, 255,
 * and the values whose products land on .5) so every rounding path runs. */
function image(cols: number, rows: number, seed: number): Uint8ClampedArray {
  const out = new Uint8ClampedArray(cols * rows * 4)
  let s = seed >>> 0 || 1
  const rand = () => {
    s ^= s << 13
    s >>>= 0
    s ^= s >>> 17
    s ^= s << 5
    s >>>= 0
    return s & 255
  }
  for (let i = 0; i < out.length; i++) {
    const px = i >> 2
    const kind = px % 5
    out[i] = kind === 0 ? 0 : kind === 1 ? 255 : kind === 2 ? (px * 7) & 255 : kind === 3 ? 10 + (px % 2) : rand()
  }
  return out
}

const SIZES: [number, number][] = [
  [1, 1],
  [4, 4],
  [7, 3],
  [33, 17],
  [96, 60],
]
const MATRICES = SCREEN_KINDS.flatMap((kind) => [screenMatrix(kind), screenMatrix(kind, 7), screenMatrix(kind, 90210)])

describe("dither_image", () => {
  it("prints every image, screen, fade and cell byte for byte as the TypeScript did", () => {
    let cases = 0
    for (const [cols, rows] of SIZES)
      for (const matrix of MATRICES)
        for (const [fade, cell] of [
          [0, 3],
          [40, 3],
          [120, 2],
          [7, 4],
          [1, 9],
        ]) {
          const want = image(cols, rows, cols * 131 + rows + fade)
          const got = want.slice()
          oracleImage(want, cols, rows, matrix, fade, cell)
          ditherImagePixels(got, cols, rows, matrix, fade, cell)
          expect(got).toEqual(want)
          cases++
        }
    expect(cases).toBe(SIZES.length * MATRICES.length * 5)
  })

  it("grows its memory for a frame larger than the module's own", () => {
    const cols = 960
    const rows = 600
    const want = image(cols, rows, 3)
    const got = want.slice()
    oracleImage(want, cols, rows, MATRICES[0], 30, 3)
    ditherImagePixels(got, cols, rows, MATRICES[0], 30, 3)
    expect(got).toEqual(want)
  })
})

describe("dither_shader", () => {
  const ramp: Rgb[] = [
    [4, 6, 9],
    [80.5, 20, 140.25],
    [230, 190, 40],
    [255, 255, 255],
  ]
  const settings: Omit<ShaderDither, "matrix">[] = [
    { dither: 1, levels: 2, mono: null, shade: 0.3 },
    { dither: 0.5, levels: 4.6, mono: null, shade: 0.3 },
    { dither: 0, levels: 1, mono: null, shade: 0 },
    { dither: 1.4, levels: 8, mono: null, shade: 0 },
    { dither: 1, levels: 2, mono: [228, 225, 216], shade: 0.25 },
    { dither: 0.35, levels: 2, mono: [12.5, 99.5, 200.7], shade: -1 },
    { dither: 1, levels: 2, mono: null, shade: 0, palette: ramp },
    { dither: 0.6, levels: 2, mono: [1, 2, 3], shade: 0, palette: ramp.slice(0, 2) },
    { dither: 0, levels: 2, mono: null, shade: 0, palette: ramp },
    { dither: 1, levels: 2, mono: null, shade: 0, palette: [ramp[0]] },
  ]
  it("dithers every readback, mode and screen byte for byte as the TypeScript did", () => {
    for (const [cols, rows] of SIZES)
      for (const matrix of MATRICES)
        for (const s of settings) {
          const src = new Uint8Array(image(cols, rows, cols + rows * 31).buffer)
          const want = createRasterBuffer(cols, rows)
          const got = createRasterBuffer(cols, rows)
          // the target's earlier frame must not show through
          got.data.fill(77)
          oracleShader(src, want, { ...s, matrix })
          ditherShaderPixels(src, got, { ...s, matrix })
          expect(got.data).toEqual(want.data)
        }
  })
})

describe("the compiled module", () => {
  it("is built from the dither.odin beside it (npm run build:wasm -w @dither-ui/kit)", () => {
    const source = readFileSync(new URL("../odin/dither.odin", import.meta.url))
    expect(createHash("sha256").update(source).digest("hex")).toBe(DITHER_WASM_SOURCE)
  })
})
