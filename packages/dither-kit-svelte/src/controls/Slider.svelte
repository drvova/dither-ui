<!-- A value, or a range of two, on a dithered track: each thumb a
  `role="slider"` the arrows, Home and End move, the track dragged by a
  pointer to the nearest thumb, ticks and a value bubble on request. -->
<script lang="ts" module>
  const CELL = 2

  type Thumb = { which: 0 | 1; value: number; min: number; max: number; name: string }
</script>

<script lang="ts">
  import { snapStep } from "@dither-ui/kit/engine/control-input.ts"
  import { paintSliderTrack, type SliderVariant } from "@dither-ui/kit/engine/control-paint.ts"
  import { onMount, untrack } from "svelte"
  import { kitFromSeed } from "@dither-ui/kit/engine/dither-paint.ts"
  import { clamp01, fillOf, type PixelColor } from "@dither-ui/kit/engine/pixel.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import { useDitherMatrix } from "../runtime/screen.svelte"
  import type { DitherSliderProps } from "./props"

  let {
    modelValue,
    onUpdateModelValue,
    label,
    min = 0,
    max = 100,
    step = 1,
    variant: variantProp,
    ticks = false,
    showValue = false,
    color: colorProp,
    disabled = false,
    seed,
    class: className,
  }: DitherSliderProps = $props()

  const s = $derived(seed !== undefined ? kitFromSeed(seed) : null)
  const color = $derived<PixelColor>(colorProp ?? s?.hue ?? "blue")
  const variant = $derived<SliderVariant>(variantProp ?? s?.variant ?? "gradient")
  const matrix = useDitherMatrix(() => seed)

  let root: HTMLDivElement | undefined
  let canvas: HTMLCanvasElement | undefined

  const isRange = $derived(Array.isArray(modelValue))
  const lo = $derived(isRange ? (modelValue as [number, number])[0] : min)
  const hi = $derived(isRange ? (modelValue as [number, number])[1] : (modelValue as number))
  const span = $derived(Math.max(1e-9, max - min))
  const toRatio = (v: number) => clamp01((v - min) / span)

  /** Which thumb is engaged — drives dragging and the value bubble. */
  let active = $state<-1 | 0 | 1>(-1)
  let focused = $state<-1 | 0 | 1>(-1)

  const tickRatios = $derived.by(() => {
    if (!ticks) return []
    const steps = span / step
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
      fillOf(color),
      fillOf("grey"),
      isRange ? toRatio(lo) : 0,
      toRatio(hi),
      variant,
      tickRatios,
      matrix(),
    )
  }

  function clampStep(value: number): number {
    return snapStep(value, step, min, min, max)
  }

  function setThumb(which: 0 | 1, value: number) {
    if (!isRange) {
      onUpdateModelValue?.(clampStep(value))
      return
    }
    const [a, b] = modelValue as [number, number]
    const v = clampStep(value)
    // Thumbs may meet but never cross.
    onUpdateModelValue?.(which === 0 ? [Math.min(v, b), b] : [a, Math.max(v, a)])
  }

  function valueFromClientX(clientX: number): number {
    const rect = root!.getBoundingClientRect()
    const t = clamp01((clientX - rect.left) / Math.max(1, rect.width))
    return min + t * span
  }

  function nearestThumb(value: number): 0 | 1 {
    if (!isRange) return 1
    return Math.abs(value - lo) <= Math.abs(value - hi) ? 0 : 1
  }

  function onPointerDown(event: PointerEvent) {
    if (disabled) return
    root?.setPointerCapture(event.pointerId)
    const v = valueFromClientX(event.clientX)
    const which = nearestThumb(v)
    active = which
    setThumb(which, v)
  }

  function onPointerMove(event: PointerEvent) {
    const which = active
    if (disabled || which === -1) return
    if (!root?.hasPointerCapture(event.pointerId)) return
    setThumb(which, valueFromClientX(event.clientX))
  }

  function onPointerUp() {
    active = -1
  }

  function onKeydown(which: 0 | 1, event: KeyboardEvent) {
    if (disabled) return
    const current = which === 0 ? lo : hi
    let next: number
    if (event.key === "ArrowLeft" || event.key === "ArrowDown") next = current - step
    else if (event.key === "ArrowRight" || event.key === "ArrowUp") next = current + step
    else if (event.key === "Home") next = min
    else if (event.key === "End") next = max
    else return
    event.preventDefault()
    setThumb(which, next)
  }

  const thumbs = $derived.by(() => {
    const list: Thumb[] = []
    if (isRange) {
      list.push({ which: 0, value: lo, min, max: hi, name: label ? `${label} minimum` : "Minimum" })
      list.push({ which: 1, value: hi, min: lo, max, name: label ? `${label} maximum` : "Maximum" })
    } else {
      list.push({ which: 1, value: hi, min, max, name: label ?? "" })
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
    return () => {
      cancelAnimationFrame(raf)
      ro?.disconnect()
    }
  })
  // Repaints on a new value, colour, bounds, texture, ticks or matrix, after
  // the first frame's.
  let mounted = false
  $effect(() => {
    void [modelValue, color, min, max, variant, ticks, matrix()]
    if (!mounted) return void (mounted = true)
    untrack(paint)
  })
</script>

<!-- The track takes the pointer; its thumbs are the sliders a reader meets. -->
<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
  bind:this={root}
  class={cn(
    "relative -my-1 h-6 w-full touch-none select-none",
    disabled ? "pointer-events-none opacity-40" : "cursor-pointer",
    className,
  )}
  onpointerdown={onPointerDown}
  onpointermove={onPointerMove}
  onpointerup={onPointerUp}
  onpointercancel={onPointerUp}

  ><div class="absolute top-1/2 h-1.5 w-full -translate-y-1/2 overflow-hidden rounded-[2px]"
    ><canvas
      bind:this={canvas}
      aria-hidden="true"
      class="absolute inset-0 h-full w-full"
      style="image-rendering: pixelated"
    ></canvas></div
  ><!-- A thumb keeps its element while its value moves (by place, not by
    value), so it holds the focus through a drag or a key. -->{#each thumbs as t, i (i)}<!-- The thumb is a 24px
      target around its 12px mark. --><div
      role="slider"
      aria-label={t.name || undefined}
      tabindex={disabled ? -1 : 0}
      aria-valuemin={t.min}
      aria-valuemax={t.max}
      aria-valuenow={t.value}
      aria-disabled={disabled || undefined}
      class="absolute top-1/2 grid size-6 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-[4px]"
      style="left: {toRatio(t.value) * 100}%"
      onkeydown={(e) => onKeydown(t.which, e)}
      onfocus={() => (focused = t.which)}
      onblur={() => (focused = -1)}
    ><span class="size-3 rounded-[2px] bg-foreground"></span></div
    >{#if showValue && (active === t.which || focused === t.which)}<div
        aria-hidden="true"
        class="pointer-events-none absolute -top-5 -translate-x-1/2 rounded border border-border bg-card px-1 py-0.5 font-mono text-[10px] text-foreground tabular-nums"
        style="left: {toRatio(t.value) * 100}%"
      >
        {t.value}
      </div>{/if}{/each}</div
>
