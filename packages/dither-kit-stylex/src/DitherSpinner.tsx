// Generated from @dither-ui/kit/solid/DitherSpinner.tsx by packages/restyle/src/stylex-layer-solid.ts: edit that
// file, then npx rs test -u packages/dither-kit-stylex/tests/stylex-layer-solid.spec.ts
import { createEffect, createMemo, type JSX, mergeProps, on, onCleanup, onMount, Show } from "solid-js"
import { directedTime, isDirected, onSeek } from "@dither-ui/kit/engine/clock.ts"
import { SPINNER_DEFAULT, spinnerFromSeed } from "@dither-ui/kit/engine/dither-paint.ts"
import { fillOf, type PixelColor, pixelPrefersReducedMotion } from "@dither-ui/kit/engine/pixel.ts"
import { rasterSrc } from "@dither-ui/kit/engine/png.ts"
import { precompiledSrc, type DitherRenderMode, type PrecompiledDither } from "@dither-ui/kit/engine/precompile.ts"
import { createRasterBuffer, putRasterBuffer } from "@dither-ui/kit/engine/raster.ts"
import { useDitherMatrix } from "@dither-ui/kit/solid/runtime/screen.ts"
import { createCanvasVisibility } from "@dither-ui/kit/solid/runtime/visibility.ts"
import { spinnerFrame } from "@dither-ui/kit/engine/surface-paint.ts"
import * as stylex from "@stylexjs/stylex"

const styles = stylex.create({
  row: { display: "inline-flex" },
})

const CELL = 2
export type DitherSpinnerProps = {
  /** @docs number (px) */
  size?: number
  color?: PixelColor
  /** @docs number (samples a spinner form)
   * @default clean arc */
  seed?: number
  renderMode?: DitherRenderMode
  /** @docs string | { src: string; width?: number; height?: number }
   * @default undefined */
  precompiled?: PrecompiledDither
}

export default function DitherSpinner(raw: DitherSpinnerProps) {
  const props = mergeProps({ size: 20, color: "blue" as PixelColor, renderMode: "live" as DitherRenderMode }, raw)

  const spin = createMemo(() => (props.seed !== undefined ? spinnerFromSeed(props.seed) : SPINNER_DEFAULT))
  const matrix = useDitherMatrix(() => props.seed)

  const cellsOf = () => Math.max(8, Math.round(props.size / CELL))
  // A static spinner is its first frame, known at render: printed once at a
  // pixel a cell (on the server too) and scaled crisp by the browser, no canvas.
  const precompiled = createMemo(
    () =>
      precompiledSrc(props.precompiled) ??
      (props.renderMode === "static"
        ? rasterSrc(spinnerFrame(cellsOf(), fillOf(props.color), 0, matrix(), spin()))
        : undefined),
  )
  let canvasRef: HTMLCanvasElement | undefined

  let teardown: (() => void) | undefined
  let wake: (() => void) | undefined
  let restartToken = 0
  // Pause the spin loop while scrolled/panned off-screen; resume on re-entry.
  const isVisible = createCanvasVisibility(
    () => canvasRef,
    () => wake?.(),
  )

  function init(): (() => void) | undefined {
    const canvas = canvasRef
    if (precompiled()) return undefined
    const ctx = canvas?.getContext("2d", { willReadFrequently: true })
    if (!canvas || !ctx) return undefined
    const fill = fillOf(props.color)
    const cells = cellsOf()
    canvas.width = cells
    canvas.height = cells

    let raf = 0
    let last = 0
    const buffer = createRasterBuffer(cells, cells)
    let imageData: ImageData | undefined

    const paintAt = (ms: number) => {
      spinnerFrame(cells, fill, (ms * spin().speed) % 1, matrix(), spin(), buffer)
      imageData = putRasterBuffer(ctx, buffer, imageData)
    }
    paintAt(0)

    wake = undefined
    let unseek: (() => void) | undefined
    if (!pixelPrefersReducedMotion()) {
      const frame = (now: number) => {
        raf = 0
        if (!isVisible() || isDirected()) return // off-screen or directed: no loop
        if (now - last < 33) {
          raf = requestAnimationFrame(frame)
          return
        }
        last = now
        paintAt(now)
        raf = requestAnimationFrame(frame)
      }
      wake = () => {
        if (isDirected()) paintAt(directedTime() ?? 0)
        else if (!raf) raf = requestAnimationFrame(frame)
      }
      // Directed (clock.ts): the phase is the moment's, no frames requested.
      unseek = onSeek((ms) => {
        if (ms === null) {
          wake?.()
          return
        }
        if (raf) cancelAnimationFrame(raf)
        raf = 0
        paintAt(ms)
      })
      wake()
    }

    return () => {
      if (raf) cancelAnimationFrame(raf)
      unseek?.()
    }
  }

  function restartRuntime() {
    const token = ++restartToken
    teardown?.()
    teardown = undefined
    if (precompiled()) return
    queueMicrotask(() => {
      if (token !== restartToken || precompiled()) return
      teardown = init()
    })
  }

  onMount(() => {
    restartRuntime()
    createEffect(
      // `spin` and `matrix` are what a still spinner (static mode, reduced
      // motion) printed its one frame from: the seed's, and the screen's.
      on([() => props.size, () => props.color, spin, matrix, () => props.renderMode, precompiled], restartRuntime, {
        defer: true,
      }),
    )
  })
  onCleanup(() => {
    restartToken += 1
    teardown?.()
  })

  const box = (): JSX.CSSProperties => ({
    width: `${props.size}px`,
    height: `${props.size}px`,
    "image-rendering": "pixelated",
  })

  return (
    <span role="status" aria-label="Loading" {...stylex.props(styles.row)}>
      <Show when={precompiled()} fallback={<canvas ref={(el) => (canvasRef = el)} style={box()} />}>
        {(src) => <img src={src()} alt="" style={box()} />}
      </Show>
    </span>
  )
}
