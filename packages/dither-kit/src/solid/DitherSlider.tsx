import { createEffect, createMemo, createSignal, Index, mergeProps, on, onCleanup, onMount, Show } from "solid-js"
import { paintSliderTrack, type SliderVariant } from "../engine/control-paint"
import { snapStep } from "../engine/control-input"
import { kitFromSeed } from "../engine/dither-paint"
import { clamp01, fillOf, type PixelColor } from "../engine/pixel"
import { cn } from "../tailwind/lib"
import { useDitherMatrix } from "./runtime/screen"

export type { SliderVariant }

const CELL = 2

export type DitherSliderProps = {
  /** A number, or a [lo, hi] pair for a range slider.
   * @docs number | [number, number] (array = range) */
  modelValue: number | [number, number]
  onUpdateModelValue?: (value: number | [number, number]) => void
  /** Accessible name for the thumb(s). */
  label?: string
  min?: number
  max?: number
  step?: number
  /** Fill texture — same vocabulary as the charts.
   * @default "gradient" */
  variant?: SliderVariant
  /** Paint tick columns at each step (or 10 divisions when steps are dense).
   * @docs boolean (tick columns at steps if ≤25, else tenths) */
  ticks?: boolean
  /** Show a value bubble above the thumb while dragging or focused.
   * @docs boolean (bubble while dragging or focused) */
  showValue?: boolean
  /** @default "blue" */
  color?: PixelColor
  disabled?: boolean
  seed?: number
  class?: string
}

export default function DitherSlider(raw: DitherSliderProps) {
  const props = mergeProps({ min: 0, max: 100, step: 1, ticks: false, showValue: false, disabled: false }, raw)
  const s = createMemo(() => (props.seed !== undefined ? kitFromSeed(props.seed) : null))
  const color = createMemo<PixelColor>(() => props.color ?? s()?.hue ?? "blue")
  const variant = createMemo<SliderVariant>(() => props.variant ?? s()?.variant ?? "gradient")
  const matrix = useDitherMatrix(() => props.seed)

  let root: HTMLDivElement | undefined
  let canvas: HTMLCanvasElement | undefined

  const isRange = createMemo(() => Array.isArray(props.modelValue))
  const lo = createMemo(() => (isRange() ? (props.modelValue as [number, number])[0] : props.min))
  const hi = createMemo(() => (isRange() ? (props.modelValue as [number, number])[1] : (props.modelValue as number)))
  const span = createMemo(() => Math.max(1e-9, props.max - props.min))
  const toRatio = (v: number) => clamp01((v - props.min) / span())

  /** Which thumb is engaged — drives dragging and the value bubble. */
  const [active, setActive] = createSignal<-1 | 0 | 1>(-1)
  const [focused, setFocused] = createSignal<-1 | 0 | 1>(-1)

  const tickRatios = createMemo(() => {
    if (!props.ticks) return []
    const steps = span() / props.step
    const count = steps <= 25 ? Math.round(steps) : 10
    return Array.from({ length: count + 1 }, (_, i) => i / count)
  })

  function paint() {
    const ctx = canvas?.getContext("2d", { willReadFrequently: true })
    if (!root || !canvas || !ctx) return
    const box = root.getBoundingClientRect()
    const cols = Math.max(4, Math.round(box.width / CELL))
    const rows = 3
    canvas.width = cols
    canvas.height = rows
    paintSliderTrack(
      ctx,
      cols,
      rows,
      fillOf(color()),
      fillOf("grey"),
      isRange() ? toRatio(lo()) : 0,
      toRatio(hi()),
      variant(),
      tickRatios(),
      matrix(),
    )
  }

  function clampStep(value: number): number {
    return snapStep(value, props.step, props.min, props.min, props.max)
  }

  function setThumb(which: 0 | 1, value: number) {
    if (!isRange()) {
      props.onUpdateModelValue?.(clampStep(value))
      return
    }
    const [a, b] = props.modelValue as [number, number]
    const v = clampStep(value)
    // Thumbs may meet but never cross.
    props.onUpdateModelValue?.(which === 0 ? [Math.min(v, b), b] : [a, Math.max(v, a)])
  }

  function valueFromClientX(clientX: number): number {
    const rect = root!.getBoundingClientRect()
    const t = clamp01((clientX - rect.left) / Math.max(1, rect.width))
    return props.min + t * span()
  }

  function nearestThumb(value: number): 0 | 1 {
    if (!isRange()) return 1
    return Math.abs(value - lo()) <= Math.abs(value - hi()) ? 0 : 1
  }

  function onPointerDown(event: PointerEvent) {
    if (props.disabled) return
    root?.setPointerCapture(event.pointerId)
    const v = valueFromClientX(event.clientX)
    const which = nearestThumb(v)
    setActive(which)
    setThumb(which, v)
  }

  function onPointerMove(event: PointerEvent) {
    const which = active()
    if (props.disabled || which === -1) return
    if (!root?.hasPointerCapture(event.pointerId)) return
    setThumb(which, valueFromClientX(event.clientX))
  }

  function onPointerUp() {
    setActive(-1)
  }

  function onKeydown(which: 0 | 1, event: KeyboardEvent) {
    if (props.disabled) return
    const current = which === 0 ? lo() : hi()
    let next: number
    if (event.key === "ArrowLeft" || event.key === "ArrowDown") next = current - props.step
    else if (event.key === "ArrowRight" || event.key === "ArrowUp") next = current + props.step
    else if (event.key === "Home") next = props.min
    else if (event.key === "End") next = props.max
    else return
    event.preventDefault()
    setThumb(which, next)
  }

  const thumbs = createMemo(() => {
    const list: { which: 0 | 1; value: number; min: number; max: number; name: string }[] = []
    if (isRange()) {
      list.push({
        which: 0,
        value: lo(),
        min: props.min,
        max: hi(),
        name: props.label ? `${props.label} minimum` : "Minimum",
      })
      list.push({
        which: 1,
        value: hi(),
        min: lo(),
        max: props.max,
        name: props.label ? `${props.label} maximum` : "Maximum",
      })
    } else {
      list.push({ which: 1, value: hi(), min: props.min, max: props.max, name: props.label ?? "" })
    }
    return list
  })

  onMount(() => {
    let ro: ResizeObserver | null = null
    const raf = requestAnimationFrame(() => {
      paint()
      if (typeof ResizeObserver !== "undefined") {
        ro = new ResizeObserver(paint)
        if (root) ro.observe(root)
      }
    })
    createEffect(
      on([() => props.modelValue, color, () => props.min, () => props.max, variant, () => props.ticks, matrix], paint, {
        defer: true,
      }),
    )
    onCleanup(() => {
      cancelAnimationFrame(raf)
      ro?.disconnect()
    })
  })

  return (
    <div
      ref={(el) => (root = el)}
      class={cn(
        "relative -my-1 h-6 w-full touch-none select-none",
        props.disabled ? "pointer-events-none opacity-40" : "cursor-pointer",
        props.class,
      )}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      <div class="absolute top-1/2 h-1.5 w-full -translate-y-1/2 overflow-hidden rounded-[2px]">
        <canvas
          ref={(el) => (canvas = el)}
          aria-hidden="true"
          class="absolute inset-0 h-full w-full"
          style={{ "image-rendering": "pixelated" }}
        />
      </div>
      {/* A thumb keeps its element while its value moves (by place, not by
          value), so it holds the focus through a drag or a key. */}
      <Index each={thumbs()}>
        {(t) => (
          <>
            {/* The thumb is a 24px target around its 12px mark. */}
            <div
              role="slider"
              aria-label={t().name || undefined}
              tabindex={props.disabled ? -1 : 0}
              aria-valuemin={t().min}
              aria-valuemax={t().max}
              aria-valuenow={t().value}
              aria-disabled={props.disabled || undefined}
              class="absolute top-1/2 grid size-6 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-[4px]"
              style={{ left: `${toRatio(t().value) * 100}%` }}
              onKeyDown={(e) => onKeydown(t().which, e)}
              onFocus={() => setFocused(t().which)}
              onBlur={() => setFocused(-1)}
            >
              <span class="size-3 rounded-[2px] bg-foreground" />
            </div>
            <Show when={props.showValue && (active() === t().which || focused() === t().which)}>
              <div
                aria-hidden="true"
                class="pointer-events-none absolute -top-5 -translate-x-1/2 rounded border border-border bg-card px-1 py-0.5 font-mono text-[10px] text-foreground tabular-nums"
                style={{ left: `${toRatio(t().value) * 100}%` }}
              >
                {t().value}
              </div>
            </Show>
          </>
        )}
      </Index>
    </div>
  )
}
