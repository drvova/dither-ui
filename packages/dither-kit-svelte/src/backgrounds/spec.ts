// A generative background, everything but its life: its props' defaults,
// how its props become its painter's params, its painter, its raster's
// cells and what restarts it. `Background.svelte` binds one to the surface
// loop; each background's component is that binding with its spec.

import type { RasterBuffer } from "@dither-ui/kit/engine/raster.ts"
import type { ScreenKind } from "@dither-ui/kit/engine/pixel.ts"
import type { DitherRenderMode, PrecompiledDither } from "@dither-ui/kit/engine/precompile.ts"

/** What every background takes beside its own props. */
export type BackgroundOptions = {
  paused?: boolean
  /** @docs number (fps, stop-motion)
   * @default 0 (smooth) */
  frameRate?: number
  /** @default devicePixelRatio */
  dpr?: number
  /** @docs string
   * @default undefined */
  mixBlendMode?: string
  /** @default undefined */
  seed?: number
  renderMode?: DitherRenderMode
  /** @docs string | { src: string; width?: number; height?: number } */
  precompiled?: PrecompiledDither
}

/** A background's props with its defaults merged under them: a default
 * stands where a prop is undefined. */
export type Resolved<P, D> = Omit<P, keyof D> & {
  [K in keyof D & keyof P]-?: Exclude<P[K], undefined>
}

/** What a spec's params and paint see beyond the props. */
export type BackgroundContext = {
  /** The nearest `DitherScreen`'s screen, else null. */
  screen: ScreenKind | null
}

/** CSS properties by name; an undefined one is not set. */
export type Styles = Record<string, string | undefined>

/** Where the pointer is over a background, as fractions of its canvas. */
export type Pointer = { x: number; y: number }

/** How a background follows the window's pointer. */
export type PointerSpec<R> = {
  /** Whether its paint is handed the pointer now (else null). */
  follows: (p: R) => boolean
  /** The time constant, in seconds, the pointer it is handed eases toward
   * the real one by; without it, the real one. */
  dampening?: (p: R) => number
}

export type BackgroundSpec<P extends BackgroundOptions, D, Params> = {
  defaults: D
  /** css px a cell before dpr scaling: a number, or read off the props. */
  cell: number | ((p: Resolved<P, D>) => number)
  maxCols: number
  maxRows: number
  params: (p: Resolved<P, D>, ctx: BackgroundContext) => Params
  /** What restarts it beside its seed, render mode, precompiled image and dpr. */
  restart?: (p: Resolved<P, D>, params: Params) => unknown[]
  /** What pauses it, its pixel ratio and its clock's speed, where its own
   * props say so (else its `paused` and `dpr`, at speed 1). */
  paused?: (p: Resolved<P, D>) => boolean
  dpr?: (p: Resolved<P, D>) => number | undefined
  timeScale?: (p: Resolved<P, D>) => number
  /** The clock a static frame is printed at, seconds (else the loop's). */
  staticClock?: number
  /** Inline styles beside the pixelated canvas's own, on the wrapper and on
   * the art (canvas or image); without it, the art blends by
   * `mixBlendMode`. */
  styles?: (p: Resolved<P, D>) => { wrap: Styles; art: Styles }
  /** It follows the pointer: its paint is handed where the pointer is. */
  pointer?: PointerSpec<Resolved<P, D>>
  paint: (
    buffer: RasterBuffer,
    params: Params,
    clock: number,
    matrix: number[][],
    dt: number,
    elapsed: number,
    pointer: Pointer | null,
  ) => void
}

/** A spec for the props `P`, its defaults and params inferred. */
export const background =
  <P extends BackgroundOptions>() =>
  <D extends { [K in keyof P]?: P[K] }, Params>(spec: BackgroundSpec<P, D, Params>) =>
    spec

/** `p`'s value of each prop, its default where it is undefined, read per
 * prop (each read tracks that prop alone). */
export function resolved<P extends object, D extends object>(props: P, defaults: D): Resolved<P, D> {
  return new Proxy(props, {
    get(target, key) {
      const value = Reflect.get(target, key)
      return value === undefined ? Reflect.get(defaults, key) : value
    },
  }) as unknown as Resolved<P, D>
}
