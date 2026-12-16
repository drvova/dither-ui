// Generated from @dither-ui/kit/solid/DitherRating.tsx by packages/restyle/src/stylex-layer-solid.ts: edit that
// file, then npx rs test -u packages/dither-kit-stylex/tests/stylex-layer-solid.spec.ts
import { createEffect, createMemo, createSignal, mergeProps, on, onMount } from "solid-js"
import { paintRating, ratingAt, ratingKey, ratingTilt } from "@dither-ui/kit/engine/control-paint.ts"
import { fillOf, type PixelColor } from "@dither-ui/kit/engine/pixel.ts"
import { cn } from "./lib"
import { useDitherMatrix } from "@dither-ui/kit/solid/runtime/screen.ts"
import * as stylex from "@stylexjs/stylex"

const styles = stylex.create({
  row: { display: "inline-flex", borderRadius: "calc(var(--radius) - 2px)", outlineStyle: "none" },
  cursorPointer: {
    cursor: "pointer",
    boxShadow: { default: null, ":focus-visible": "0 0 0 calc(2px + 0px) var(--ring)" },
  },
})

const CELL = 2

export type DitherRatingProps = {
  /** @docs number (with onUpdateModelValue) */
  modelValue?: number
  onUpdateModelValue?: (value: number) => void
  max?: number
  color?: PixelColor
  /** @docs number (px per star) */
  size?: number
  /** @docs boolean (fractions allowed) */
  readonly?: boolean
  /** @docs string (accessible name) */
  label?: string
  /** @docs number (star tilt + scatter)
   * @default clean */
  seed?: number
}

export default function DitherRating(raw: DitherRatingProps) {
  const props = mergeProps(
    { modelValue: 0, max: 5, color: "orange" as PixelColor, size: 22, readonly: false, label: "Rating" },
    raw,
  )

  const matrix = useDitherMatrix(() => props.seed)
  const rot = createMemo(() => ratingTilt(props.seed))

  let canvas: HTMLCanvasElement | undefined
  const [hover, setHover] = createSignal<number | null>(null)
  const display = createMemo(() => hover() ?? props.modelValue)

  function paint() {
    const ctx = canvas?.getContext("2d", { willReadFrequently: true })
    if (!canvas || !ctx) return
    const cells = Math.max(6, Math.round(props.size / CELL))
    canvas.width = cells * props.max
    canvas.height = cells
    paintRating(ctx, cells, props.max, display(), fillOf(props.color), matrix(), rot())
  }

  onMount(() => {
    paint()
    createEffect(
      on([() => props.modelValue, () => props.max, () => props.color, () => props.size, hover, matrix], paint, {
        defer: true,
      }),
    )
  })

  function starAt(e: PointerEvent): number {
    const el = e.currentTarget as HTMLElement
    const rect = el.getBoundingClientRect()
    return ratingAt((e.clientX - rect.left) / rect.width, props.max)
  }
  const onMove = (e: PointerEvent) => {
    if (!props.readonly) setHover(starAt(e))
  }
  const onLeave = () => setHover(null)
  const commit = (e: PointerEvent) => {
    if (props.readonly) return
    const v = starAt(e)
    props.onUpdateModelValue?.(props.modelValue === v ? v - 1 : v) // click same star to clear one
  }
  function onKey(e: KeyboardEvent) {
    if (props.readonly) return
    const v = ratingKey(e.key, props.modelValue, props.max)
    if (v === null) return
    e.preventDefault()
    if (v !== props.modelValue) props.onUpdateModelValue?.(v)
  }

  return (
    <span
      role={props.readonly ? "img" : "slider"}
      tabindex={props.readonly ? undefined : 0}
      aria-label={props.label}
      aria-readonly={props.readonly || undefined}
      aria-valuemin={props.readonly ? undefined : 0}
      aria-valuemax={props.readonly ? undefined : props.max}
      aria-valuenow={props.readonly ? undefined : props.modelValue}
      aria-valuetext={`${props.modelValue} out of ${props.max}`}
      class={cn(styles.row, !props.readonly && styles.cursorPointer)}
      on:pointermove={onMove}
      on:pointerleave={onLeave}
      on:pointerdown={commit}
      onKeyDown={onKey}
    >
      <canvas
        ref={(el) => (canvas = el)}
        aria-hidden="true"
        style={{
          width: `${props.size * props.max}px`,
          height: `${props.size}px`,
          "image-rendering": "pixelated",
        }}
      />
    </span>
  )
}
