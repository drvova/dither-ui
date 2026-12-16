<!-- A loading placeholder: a muted dithered field that breathes, its pixels
  flipping through their thresholds as the density sweeps. -->
<script lang="ts" module>
  const CELL = 2
</script>

<script lang="ts">
  import { densityAt, levelOf, paintSkeleton, SHIMMER_DEFAULT, shimmerFromSeed } from "@dither-ui/kit/engine/surface-paint.ts"
  import { onMount } from "svelte"
  import { directedTime, isDirected, onSeek } from "@dither-ui/kit/engine/clock.ts"
  import { pixelPrefersReducedMotion } from "@dither-ui/kit/engine/pixel.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import { useDitherMatrix } from "../runtime/screen.svelte"
  import { useCanvasVisibility } from "../runtime/visibility.svelte"
  import { onChange } from "../runtime/surface.svelte"
  import type { DitherSkeletonProps } from "./props"

  let { seed: seedProp, class: className }: DitherSkeletonProps = $props()

  // Read once, as the component is made: a skeleton keeps its character.
  // The screen around it is the print's, and a new one starts it again.
  // svelte-ignore state_referenced_locally
  const seed = seedProp
  const shimmer = seed !== undefined ? shimmerFromSeed(seed) : SHIMMER_DEFAULT
  const screenMatrix = useDitherMatrix(() => seed)

  let wrapEl: HTMLDivElement | undefined
  let canvasEl: HTMLCanvasElement | undefined

  let teardown: (() => void) | undefined
  let wake: (() => void) | undefined
  // Pause the shimmer loop while off-screen; resume on re-entry.
  const isVisible = useCanvasVisibility(
    () => canvasEl,
    () => wake?.(),
  )

  function init(): (() => void) | undefined {
    const wrap = wrapEl
    const canvas = canvasEl
    const ctx = canvas?.getContext("2d", { willReadFrequently: true })
    if (!wrap || !canvas || !ctx) return undefined
    const reduce = pixelPrefersReducedMotion()
    const matrix = screenMatrix()

    let cols = 0
    let rows = 0
    let phase = 0
    let raf = 0
    // A frame is painted only when the count of thresholds the density clears
    // changes (at most 17 frames); between crossings the canvas already holds
    // it, so the loop costs a sine and a count.
    const thresholds = matrix.flat()
    let painted = -1

    const draw = () => {
      const density = densityAt(shimmer, phase)
      const level = levelOf(thresholds, density)
      if (level === painted) return
      painted = level
      paintSkeleton(ctx, cols, rows, density, matrix)
    }

    const resize = () => {
      const box = wrap.getBoundingClientRect()
      cols = Math.max(4, Math.round(box.width / CELL))
      rows = Math.max(2, Math.round(box.height / CELL))
      canvas.width = cols
      canvas.height = rows
      painted = -1
      draw()
    }
    resize()

    const tick = (now: number) => {
      if (!isVisible() || isDirected()) {
        raf = 0
        return // off-screen or directed: no loop
      }
      phase = now * shimmer.rate
      draw()
      raf = requestAnimationFrame(tick)
    }
    // Directed (clock.ts): the shimmer phase is the moment's.
    const paintAt = (ms: number) => {
      if (raf) cancelAnimationFrame(raf)
      raf = 0
      phase = ms * shimmer.rate
      draw()
    }
    wake = undefined
    let unseek: (() => void) | undefined
    if (!reduce) {
      wake = () => {
        if (isDirected()) paintAt(directedTime() ?? 0)
        else if (!raf) raf = requestAnimationFrame(tick)
      }
      unseek = onSeek((ms) => (ms === null ? wake?.() : paintAt(ms)))
      wake()
    }

    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(resize) : null
    ro?.observe(wrap)

    return () => {
      if (raf) cancelAnimationFrame(raf)
      unseek?.()
      ro?.disconnect()
    }
  }

  const restart = () => {
    teardown?.()
    teardown = init()
  }
  onMount(() => {
    requestAnimationFrame(restart)
    return () => teardown?.()
  })
  onChange(screenMatrix, restart)
</script>

<div bind:this={wrapEl} aria-hidden="true" class={cn("relative overflow-hidden", className)}>
  <canvas bind:this={canvasEl} class="absolute inset-0 h-full w-full" style:image-rendering="pixelated"></canvas>
</div>
