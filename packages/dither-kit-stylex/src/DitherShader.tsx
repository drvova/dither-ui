// Generated from @dither-ui/kit/solid/DitherShader.tsx by packages/restyle/src/stylex-layer-solid.ts: edit that
// file, then npx rs test -u packages/dither-kit-stylex/tests/stylex-layer-solid.spec.ts
import { createEffect, createMemo, createSignal, mergeProps, on, onCleanup, onMount, Show } from "solid-js"
import type { ChannelInput } from "@dither-ui/kit/engine/gl.ts"
import type { PixelColor } from "@dither-ui/kit/engine/pixel.ts"
import type { DitherRenderMode } from "@dither-ui/kit/engine/precompile.ts"
import { sampleShader, type ShaderProgram, wrapShader } from "@dither-ui/kit/engine/shader.ts"
import {
  createShaderLoader,
  createShaderPass,
  shaderDither,
  shaderNote,
  type ShaderState,
  type ShaderStatus,
} from "@dither-ui/kit/engine/shader-pass.ts"
import { ditherShaderPixels, type ShaderDither } from "@dither-ui/kit/engine/wasm.ts"
import { cn, type StyleProp } from "./lib"
import { useDitherMatrix } from "@dither-ui/kit/solid/runtime/screen.ts"
import { createDitherBackground, type DitherSurface } from "@dither-ui/kit/solid/runtime/surface.ts"
import * as stylex from "@stylexjs/stylex"

const styles = stylex.create({
  canvas: { position: "absolute", inset: "0px", height: "100%", width: "100%" },
  p: {
    position: "absolute",
    insetInline: "0px",
    bottom: "0.5rem",
    paddingInline: "0.5rem",
    textAlign: "center",
    fontFamily: "var(--font-mono)",
    fontSize: "10px",
    overflowWrap: "break-word",
    color: "var(--muted-foreground)",
  },
  frame: { position: "relative", display: "block", height: "100%", width: "100%", overflow: "hidden" },
})

export type { ShaderDither, ShaderProgram }
export { ditherShaderPixels, sampleShader, wrapShader }

/** What `iChannelN` may be bound to: a kit surface (a component instance,
 * its exposed surface, or its canvas), or any canvas, image or video. */
export type ShaderChannel = ChannelInput

/** What the shader hands its `ref`: its surface, for another surface to read. */
export type DitherShaderApi = { surface: DitherSurface }

export type DitherShaderProps = {
  /** URL of a .frag / .glsl file.
   * @docs string: URL of a .frag / .glsl file
   * @default undefined */
  src?: string
  /** Inline GLSL: Shadertoy `mainImage` or a raw `main`; wins over `src`.
   * @docs string: inline GLSL (Shadertoy mainImage or a raw main); wins over src
   * @default undefined */
  source?: string
  /** Up to four sources bound as `iChannel0..3`: other kit surfaces (pulled
   * at the same clock time), or any canvas, image or video.
   * @docs (surface | component | canvas | image | video)[]: bound as iChannel0..3; a kit surface is pulled at the same
   *   clock time, so the graph seeks and renders as one
   * @default undefined */
  channels?: ShaderChannel[]
  /** Tint of the mono mode, and `iColor` in the shader.
   * @docs PixelColor: the mono tint and iColor */
  color?: PixelColor
  /** A palette ramp, dark to light: luminance picks the band, the Bayer cell dithers between bands.
   * @docs PixelColor[]: a palette ramp; luminance picks the band, the Bayer cell dithers between bands
   * @default undefined */
  colors?: PixelColor[]
  /** Threshold luminance to 1 bit in `color` instead of keeping the shader's colours.
   * @docs boolean: 1-bit luminance in color instead of the shader's colours */
  mono?: boolean
  /** 0 smooth → 1 fully quantized.
   * @docs number: 0 smooth → 1 fully quantized */
  dither?: number
  /** Colour levels per channel (2 = the 8-colour look).
   * @docs number: colour levels per channel (2 = eight colours) */
  levels?: number
  /** Mono: alpha floor of the unlit cells, 0-1.
   * @docs number: in mono, the alpha floor of unlit cells */
  shade?: number
  /** Multiplies iTime.
   * @docs number: multiplies iTime */
  speed?: number
  /** Seeds the dither matrix, `iSeed`, and without src/source the sample shader.
   * @docs number: dither matrix + the sample shader
   * @default undefined */
  seed?: number
  /** Backing cell size in CSS px: bigger is chunkier.
   * @docs number: backing cell in CSS px; the shader runs at this resolution */
  cell?: number
  /** Feed the pointer to iMouse.
   * @docs boolean: the pointer feeds iMouse */
  interactive?: boolean
  /** Accessible name.
   * @docs string: accessible name */
  label?: string
  dpr?: number
  /** Stop-motion cadence in fps (0 = smooth; see timing.ts).
   * @docs number: stop-motion cadence in fps (0 = smooth) */
  frameRate?: number
  paused?: boolean
  renderMode?: DitherRenderMode
  class?: string
  xstyle?: StyleProp
  ref?: (api: DitherShaderApi) => void
}

const MAX_COLS = 480
const MAX_ROWS = 320

export default function DitherShader(raw: DitherShaderProps) {
  const props = mergeProps(
    {
      src: "",
      source: "",
      color: "blue" as PixelColor,
      mono: false,
      dither: 1,
      levels: 2,
      shade: 0,
      speed: 1,
      cell: 3,
      interactive: true,
      label: "Shader",
      paused: false,
      frameRate: 0,
      renderMode: "live" as DitherRenderMode,
    },
    raw,
  )

  let wrap: HTMLDivElement | undefined
  let canvas: HTMLCanvasElement | undefined
  const [code, setCode] = createSignal("")
  const [status, setStatus] = createSignal<ShaderStatus>("ready")
  const [problem, setProblem] = createSignal("")
  const note = createMemo(() => shaderNote(status(), problem()))
  const state: ShaderState = {
    status,
    say(next, why) {
      setStatus(next)
      if (why !== undefined) setProblem(why)
    },
    code,
    setCode,
  }

  // ---- source -------------------------------------------------------------------

  const loader = createShaderLoader(state)
  const from = () => ({ source: props.source, src: props.src, seed: props.seed })
  const load = () => loader.load(from())

  // What is at hand is taken while rendering, so a server prints the same
  // state; a file is fetched once mounted.
  if (!loader.inline(from())) setStatus("loading")
  onMount(() => {
    if (status() === "loading") load()
    createEffect(on(() => [props.source, props.src, props.seed], load, { defer: true }))
  })

  // ---- the GPU half ---------------------------------------------------------------

  const matrix = useDitherMatrix(() => props.seed)
  const dither = createMemo(() => shaderDither(matrix(), props))
  const pass = createShaderPass(state, {
    paused: () => props.paused,
    speed: () => props.speed,
    channels: () => props.channels,
    color: () => props.color,
    seed: () => props.seed,
    dither,
    interactive: () => props.interactive,
  })

  onMount(() => {
    onCleanup(() => {
      loader.stop()
      pass.dispose()
    })
    pass.watch(wrap)
  })

  const surface = createDitherBackground({
    wrap: () => wrap ?? null,
    canvas: () => canvas ?? null,
    cell: () => Math.max(1, props.cell),
    maxCols: MAX_COLS,
    maxRows: MAX_ROWS,
    dpr: () => props.dpr,
    paused: () => props.paused,
    renderMode: () => props.renderMode,
    precompiled: () => undefined,
    restart: () => [
      props.renderMode,
      props.dpr,
      props.cell,
      code(),
      props.seed,
      props.color,
      props.colors,
      props.mono,
      props.dither,
      props.levels,
      props.shade,
      props.speed,
      props.channels,
    ],
    frameRate: () => props.frameRate,
    render: pass.draw,
  })

  props.ref?.({ surface })

  return (
    <div
      ref={(el) => (wrap = el)}
      role="img"
      aria-label={props.label}
      data-state={status()}
      class={cn(styles.frame, props.xstyle, props.class)}
      onPointerDown={(e) => pass.press(wrap, e)}
      onPointerMove={(e) => pass.move(wrap, e)}
      onPointerUp={pass.release}
      onPointerCancel={pass.release}
      onPointerLeave={pass.release}
    >
      <canvas ref={(el) => (canvas = el)} {...stylex.props(styles.canvas)} style={{ "image-rendering": "pixelated" }} />
      <Show when={note()}>
        <p {...stylex.props(styles.p)} aria-live="polite">
          {note()}
        </p>
      </Show>
    </div>
  )
}
