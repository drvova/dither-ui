import { createEffect, createMemo, mergeProps, on, onCleanup, onMount, Show } from "solid-js"
import { rasterSrc } from "../engine/png"
import { type AvatarPattern } from "../engine/avatar-pattern"
import { kitFromSeed } from "../engine/dither-paint"
import { type PixelBloomInput, type PixelColor, bloomLayerStyle, pixelBloomStyle } from "../engine/pixel"
import { cn } from "../tailwind/lib"
import { useDitherMatrix } from "./runtime/screen"
import { avatarModel, avatarFrame, paintAvatar, type AvatarMirror } from "../engine/avatar"

// Defaults: 8×8 cells mirrored across one axis → 32 free pattern bits. With
// the mirror axis bit and 180 hues that's ≈ 1.5 trillion distinct avatars.
// Both are now props — `grid` (even, 4–16) and `cellPx` drive the resolution.

export type { AvatarMirror }

export type DitherAvatarProps = {
  name: string
  /** Colour override — palette name, hue number, or hex. Derived from the
   * name when omitted (or when the legacy `hue` prop is set). */
  color?: PixelColor
  /** @docs number (px) */
  size?: number
  /** @docs number 0…360
   * @default from name */
  hue?: number
  /** @docs "auto" | "on" | "off" */
  mirror?: AvatarMirror
  grid?: number // even cell count per side (4–16)
  /** Explicit cells (drawn or image-derived) — overrides the seeded pattern. */
  pattern?: AvatarPattern
  cellPx?: number // backing px per cell — dither resolution inside a cell
  density?: number // additive density bias (-0.5–0.5)
  offTier?: number // 0–1 alpha of unlit backing pixels
  seed?: number
  animate?: boolean
  /** @docs "off" | "low" | "high" | "aura"
   * @default "off" */
  bloom?: PixelBloomInput
  animationDuration?: number
  replayToken?: number
  class?: string
}

export default function DitherAvatar(raw: DitherAvatarProps) {
  const props = mergeProps(
    {
      mirror: "auto" as AvatarMirror,
      grid: 8,
      cellPx: 4,
      density: 0,
      offTier: 0.35,
      animate: true,
      animationDuration: 600,
      replayToken: 0,
    },
    raw,
  )

  const s = createMemo(() => (props.seed !== undefined ? kitFromSeed(props.seed) : null))
  const effHue = createMemo(() => props.hue ?? s()?.hue)
  const effBloom = createMemo<PixelBloomInput>(() => props.bloom ?? (props.seed !== undefined ? props.seed : "off"))
  const matrix = useDitherMatrix(() => props.seed)

  let canvas: HTMLCanvasElement | undefined
  let bloomCanvas: HTMLCanvasElement | undefined
  const bloomStyle = createMemo(() => pixelBloomStyle(effBloom()))

  const model = () => avatarModel(props.name, props.color ?? effHue(), props.mirror, props.grid, props.pattern)
  const opts = () => ({ cellPx: props.cellPx, boost: props.density, offTier: props.offTier })
  // An avatar that does not enter is one frame known at render: printed once
  // at a pixel a backing cell (on the server too) and scaled crisp, no canvas.
  const still = createMemo(() => (props.animate ? undefined : rasterSrc(avatarFrame(model(), matrix(), 1, opts()))))

  let teardown: (() => void) | undefined
  function paint() {
    teardown?.()
    teardown = undefined
    if (!canvas || still()) return
    teardown = paintAvatar(canvas, bloomStyle() ? (bloomCanvas ?? null) : null, model(), matrix(), {
      duration: props.animationDuration,
      ...opts(),
    })
  }

  onMount(() => {
    paint()
    createEffect(
      on(
        () => [
          props.name,
          props.color,
          props.hue,
          props.mirror,
          props.grid,
          props.cellPx,
          props.density,
          props.offTier,
          props.animate,
          props.animationDuration,
          props.replayToken,
          props.bloom,
          props.pattern,
          props.seed,
          matrix(),
        ],
        paint,
        { defer: true },
      ),
    )
  })
  onCleanup(() => teardown?.())

  return (
    <div
      role="img"
      aria-label={`${props.name} avatar`}
      class={cn("relative", props.class)}
      style={props.size != null ? { width: `${props.size}px`, height: `${props.size}px` } : undefined}
    >
      <Show
        when={still()}
        fallback={
          <>
            <canvas
              ref={(el) => (canvas = el)}
              class="absolute inset-0 h-full w-full"
              style={{ "image-rendering": "pixelated" }}
            />
            <Show when={bloomStyle()}>
              {(style) => (
                <canvas
                  ref={(el) => (bloomCanvas = el)}
                  class="pointer-events-none absolute inset-0 h-full w-full"
                  style={bloomLayerStyle(style())}
                />
              )}
            </Show>
          </>
        }
      >
        {(src) => (
          <>
            <img src={src()} alt="" class="absolute inset-0 h-full w-full" style={{ "image-rendering": "pixelated" }} />
            <Show when={bloomStyle()}>
              {(style) => (
                <img
                  src={src()}
                  alt=""
                  class="pointer-events-none absolute inset-0 h-full w-full"
                  style={bloomLayerStyle(style())}
                />
              )}
            </Show>
          </>
        )}
      </Show>
    </div>
  )
}
