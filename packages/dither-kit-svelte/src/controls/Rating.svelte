<!-- A rating in dithered stars: a `role="slider"` a pointer or the arrows
  set (a click on the chosen star clears one), or, read-only, an image
  whose stars fill to any fraction. -->
<script lang="ts" module>
  const CELL = 2
</script>

<script lang="ts">
  import { paintRating, ratingAt, ratingKey, ratingTilt } from "@dither-ui/kit/engine/control-paint.ts"
  import { onMount, untrack } from "svelte"
  import { fillOf } from "@dither-ui/kit/engine/pixel.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import { useDitherMatrix } from "../runtime/screen.svelte"
  import type { DitherRatingProps } from "./props"

  let {
    modelValue = 0,
    onUpdateModelValue,
    max = 5,
    color = "orange",
    size = 22,
    readonly = false,
    label = "Rating",
    seed,
  }: DitherRatingProps = $props()

  const matrix = useDitherMatrix(() => seed)
  const rot = $derived(ratingTilt(seed))

  let canvas: HTMLCanvasElement | undefined
  let hover = $state<number | null>(null)
  const display = $derived(hover ?? modelValue)

  function paint() {
    const ctx = canvas?.getContext("2d", { willReadFrequently: true })
    if (!canvas || !ctx) return
    const cells = Math.max(6, Math.round(size / CELL))
    canvas.width = cells * max
    canvas.height = cells
    paintRating(ctx, cells, max, display, fillOf(color), matrix(), rot)
  }

  onMount(paint)
  // Repaints on a new value, count, colour, size, hover or matrix, after
  // the first paint.
  let mounted = false
  $effect(() => {
    void [modelValue, max, color, size, hover, matrix()]
    if (!mounted) return void (mounted = true)
    untrack(paint)
  })

  function starAt(e: PointerEvent): number {
    const el = e.currentTarget as HTMLElement
    const rect = el.getBoundingClientRect()
    return ratingAt((e.clientX - rect.left) / rect.width, max)
  }
  const onMove = (e: PointerEvent) => {
    if (!readonly) hover = starAt(e)
  }
  const onLeave = () => (hover = null)
  const commit = (e: PointerEvent) => {
    if (readonly) return
    const v = starAt(e)
    onUpdateModelValue?.(modelValue === v ? v - 1 : v) // click same star to clear one
  }
  function onKey(e: KeyboardEvent) {
    if (readonly) return
    const v = ratingKey(e.key, modelValue, max)
    if (v === null) return
    e.preventDefault()
    if (v !== modelValue) onUpdateModelValue?.(v)
  }
</script>

<!-- A slider while it can be set; read-only, an image no key reaches. -->
<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<span
  role={readonly ? "img" : "slider"}
  tabindex={readonly ? undefined : 0}
  aria-label={label}
  aria-readonly={readonly || undefined}
  aria-valuemin={readonly ? undefined : 0}
  aria-valuemax={readonly ? undefined : max}
  aria-valuenow={readonly ? undefined : modelValue}
  aria-valuetext={`${modelValue} out of ${max}`}
  class={cn("inline-flex rounded-sm outline-none", !readonly && "cursor-pointer focus-visible:ring-2 focus-visible:ring-ring")}
  onpointermove={onMove}
  onpointerleave={onLeave}
  onpointerdown={commit}
  onkeydown={onKey}
  ><canvas
    bind:this={canvas}
    aria-hidden="true"
    style="image-rendering: pixelated; width: {size * max}px; height: {size}px"
  ></canvas></span
>
