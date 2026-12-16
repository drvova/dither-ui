// The kit's pixel routines, compiled to WebAssembly (`build.mjs` writes
// `src/engine/dither-wasm.ts`). Every routine works in place on memory the
// engine lays out (`src/engine/wasm.ts`) and reproduces the JavaScript
// arithmetic it replaced byte for byte: f64 throughout, `Math.round` ties
// toward +infinity, and a store into a Uint8ClampedArray rounds ties to even.
package dither

// `f64.floor`, one instruction (core:math's floor is a software routine).
@(default_calling_convention = "none")
foreign _ {
	@(link_name = "llvm.floor.f64")
	floor :: proc(x: f64) -> f64 ---
}

@(private)
js_round :: #force_inline proc "contextless" (x: f64) -> f64 {
	r := floor(x)
	return r + 1 if x - r >= 0.5 else r
}

@(private)
clamped_u8 :: #force_inline proc "contextless" (x: f64) -> u8 {
	if !(x > 0) do return 0
	if x >= 255 do return 255
	f := floor(x)
	d := x - f
	if d > 0.5 do return u8(f + 1)
	if d < 0.5 do return u8(f)
	return u8(f) if u64(f) % 2 == 0 else u8(f + 1)
}

@(private)
clamp01 :: #force_inline proc "contextless" (t: f64) -> f64 {
	return 0 if t < 0 else (1 if t > 1 else t)
}

@(private)
luma :: #force_inline proc "contextless" (r, g, b: u8) -> f64 {
	return (0.2126 * f64(r) + 0.7152 * f64(g) + 0.0722 * f64(b)) / 255
}

// An image ordered-dithered in place (`DitherImage`): each cell keeps its
// hue, lit at full strength where its luma clears the matrix and at 0.45
// where it does not; within `fade_cells` of an edge it darkens and drops out
// through the same matrix. `screen` is the matrix's 16 f64 thresholds, row-major.
@(export)
dither_image :: proc "c" (data: [^]u8, cols, rows: i32, screen: [^]f64, fade, cell: f64) {
	f := max(1, js_round(fade / cell))
	for y in 0 ..< rows {
		for x in 0 ..< cols {
			i := (y * cols + x) * 4
			t := screen[(y & 3) * 4 + (x & 3)]
			e := 1.0
			if fade > 0 {
				m := min(min(x, cols - 1 - x), min(y, rows - 1 - y))
				e = min(f64(m) / f, 1)
				if e < 1 && e * e <= t {
					data[i + 3] = 0
					continue
				}
			}
			k := (1.0 if luma(data[i], data[i + 1], data[i + 2]) > t else 0.45) * (0.25 + 0.75 * e)
			// a byte times k (0 < k <= 1), rounded: a byte again
			data[i] = u8(js_round(f64(data[i]) * k))
			data[i + 1] = u8(js_round(f64(data[i + 1]) * k))
			data[i + 2] = u8(js_round(f64(data[i + 2]) * k))
		}
	}
}

// A GL readback (rows bottom-up) dithered into a raster (`DitherShader`):
// through a palette ramp when `bands >= 2`, else to the `mono` tint when
// `has_mono`, else each channel quantized to `levels`. `palette` and `mono`
// are f64 rgb triples.
@(export)
dither_shader :: proc "c" (
	src: [^]u8,
	dst: [^]u8,
	cols, rows: i32,
	screen: [^]f64,
	dither, levels: f64,
	has_mono: b32,
	mono: [^]f64,
	shade: f64,
	palette: [^]f64,
	bands: i32,
) {
	d := clamp01(dither)
	steps := max(1, js_round(levels) - 1)
	sh := clamp01(shade)
	for y in 0 ..< rows {
		srow := (rows - 1 - y) * cols
		for x in 0 ..< cols {
			s := (srow + x) * 4
			o := (y * cols + x) * 4
			th := screen[(y & 3) * 4 + (x & 3)]
			a := src[s + 3]
			if bands >= 2 {
				lum := luma(src[s], src[s + 1], src[s + 2])
				band := i32(floor(lum * f64(bands - 1) + th))
				col := palette[min(bands - 1, band) * 3:]
				if d < 1 {
					// sampleRgbGradient(palette, lum)
					g := clamp01(lum) * f64(bands - 1)
					gi := i32(floor(g))
					frac := g - f64(gi)
					ca := palette[gi * 3:]
					cb := palette[min(gi + 1, bands - 1) * 3:]
					for c in 0 ..< i32(3) {
						smooth := ca[c] + (cb[c] - ca[c]) * frac
						dst[o + c] = clamped_u8(js_round(smooth * (1 - d) + col[c] * d))
					}
				} else {
					for c in 0 ..< i32(3) do dst[o + c] = clamped_u8(col[c])
				}
				dst[o + 3] = a
				continue
			}
			if has_mono {
				lum := luma(src[s], src[s + 1], src[s + 2])
				q := 1.0 if lum + th >= 1 else 0.0
				v := lum * (1 - d) + q * d
				for c in 0 ..< i32(3) do dst[o + c] = clamped_u8(mono[c])
				dst[o + 3] = clamped_u8(js_round((sh + (1 - sh) * v) * f64(a)))
				continue
			}
			for c in 0 ..< i32(3) {
				v := f64(src[s + c]) / 255
				q := floor(v * steps + th) / steps
				// v and q in 0..1, d in 0..1: a byte once rounded
				dst[o + c] = u8(js_round((v * (1 - d) + q * d) * 255))
			}
			dst[o + 3] = a
		}
	}
}
