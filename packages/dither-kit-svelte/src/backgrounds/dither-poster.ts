// DitherPoster: the Solid layer's `DitherPoster` as a background spec
// (`spec.ts`): its cell is a prop, and its composition and params restart it.

import { fillOf, type PixelColor, type ScreenKind } from "@dither-ui/kit/engine/pixel.ts"
import { paintPoster, posterLayout } from "@dither-ui/kit/engine/poster.ts"
import { background, type BackgroundOptions } from "./spec"

export type DitherPosterProps = Omit<BackgroundOptions, "mixBlendMode"> & {
  /** The inks the tiles are printed in.
   * @docs PixelColor[] (palette names, hues or hex)
   * @default ['blue', 'orange', 'grey'] */
  inks?: PixelColor[]
  /** What a tile's open screen cells show where it has no second ink: a colour, or the page beneath.
   * @docs PixelColor | 'transparent'
   * @default 'transparent' */
  ground?: PixelColor | "transparent"
  /** The screen every tone prints through; default the screen of a `DitherScreen` around it, else Bayer.
   * @docs 'bayer' | 'line' | 'diagonal' | 'dot' | 'cross'
   * @default a DitherScreen's, else 'bayer' */
  screen?: ScreenKind
  /** @docs number (the composition) */
  seed?: number
  /** How fast the screen slides inside the mark, in cells per second.
   * @docs number (cells per second the screen slides inside the mark) */
  speed?: number
  /** Cell size in CSS px.
   * @docs number (px) */
  cell?: number
}

export const DITHER_POSTER = background<DitherPosterProps>()({
  defaults: {
    inks: ["blue", "orange", "grey"] as PixelColor[],
    ground: "transparent" as PixelColor | "transparent",
    seed: 7,
    speed: 2,
    cell: 2,
  },
  cell: (p) => p.cell,
  maxCols: 480,
  maxRows: 360,
  params: (p, ctx) => ({
    layout: posterLayout(p.seed, Math.max(1, p.inks.length)),
    print: {
      inks: (p.inks.length ? p.inks : ["grey"]).map(fillOf),
      ground: p.ground === "transparent" ? null : fillOf(p.ground),
      screen: p.screen ?? ctx.screen ?? "bayer",
      speed: p.speed,
    },
  }),
  restart: (p, params) => [p.cell, params.print],
  styles: () => ({ wrap: {}, art: {} }),
  paint: (buffer, params, clock) => paintPoster(buffer, params.layout, params.print, clock),
})
