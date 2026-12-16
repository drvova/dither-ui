<!-- A dithered wash filling its positioned parent: one ink fading to another
  (or to nothing) along a direction, printed through the screen in effect;
  static, painted when the page is idle; precompiled, an image. -->
<script lang="ts">
  import { onMount } from "svelte"
  import { kitFromSeed } from "@dither-ui/kit/engine/dither-paint.ts"
  import { bloomLayerStyle, pixelBloomStyle, styleText, type PixelBloomInput } from "@dither-ui/kit/engine/pixel.ts"
  import {
    DEFAULT_MAX_COLS,
    DEFAULT_MAX_ROWS,
    precompiledSrc,
    renderDitherGradient,
    STATIC_DEFAULT_MAX_COLS,
    STATIC_DEFAULT_MAX_ROWS,
  } from "@dither-ui/kit/engine/precompile.ts"
  import { putRasterBuffer } from "@dither-ui/kit/engine/raster.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import { useScreen } from "../runtime/screen.svelte"
  import { onChange } from "../runtime/surface.svelte"
  import type { DitherGradientProps } from "./props"

  let {
    from,
    to,
    direction,
    cell,
    opacity,
    bloom,
    seed,
    class: className,
    renderMode = "live",
    precompiled: precompiledProp,
    maxCols,
    maxRows,
  }: DitherGradientProps = $props()
  const screen = useScreen()

  const s = $derived(seed !== undefined ? kitFromSeed(seed) : null)
  const effFrom = $derived(from ?? s?.hue ?? "blue")
  const effTo = $derived(to ?? "transparent")
  const effDirection = $derived(direction ?? s?.direction ?? "up")
  const effCell = $derived(cell ?? s?.cell ?? 3)
  const effOpacity = $derived(opacity ?? s?.opacity ?? 1)
  const effBloom = $derived<PixelBloomInput>(bloom ?? (seed !== undefined ? seed : "off"))
  const precompiled = $derived(precompiledSrc(precompiledProp))

  /** Effective resolution caps: static mode auto-uses lower caps unless overridden. */
  const effMaxCols = $derived(
    maxCols !== undefined ? maxCols : renderMode === "static" ? STATIC_DEFAULT_MAX_COLS : DEFAULT_MAX_COLS,
  )
  const effMaxRows = $derived(
    maxRows !== undefined ? maxRows : renderMode === "static" ? STATIC_DEFAULT_MAX_ROWS : DEFAULT_MAX_ROWS,
  )
  let wrapEl: HTMLDivElement | undefined
  let canvasEl: HTMLCanvasElement | undefined = $state()
  let bloomEl: HTMLCanvasElement | undefined = $state()
  const bloomStyle = $derived(pixelBloomStyle(effBloom))

  let ro: ResizeObserver | null = null
  let timer = 0
  let idleHandle = 0
  let restartToken = 0
  let imageData: ImageData | undefined
  function paint() {
    const wrap = wrapEl
    const canvas = canvasEl
    if (!wrap || !canvas || !canvas.isConnected || precompiled) return
    const box = wrap.getBoundingClientRect()
    const ctx = canvas.getContext("2d", { willReadFrequently: true })
    if (!ctx) return
    const raster = renderDitherGradient({
      width: box.width,
      height: box.height,
      from: effFrom,
      to: effTo,
      direction: effDirection,
      cell: effCell,
      opacity: effOpacity,
      seed,
      screen: screen?.(),
      maxCols: effMaxCols,
      maxRows: effMaxRows,
    })
    canvas.width = raster.width
    canvas.height = raster.height
    imageData = putRasterBuffer(ctx, raster, imageData)
    const glow = bloomStyle ? bloomEl : undefined
    const bloomCtx = glow?.getContext("2d")
    if (glow && bloomCtx) {
      glow.width = raster.width
      glow.height = raster.height
      bloomCtx.drawImage(canvas, 0, 0)
    }
  }

  function stopRuntime() {
    clearTimeout(timer)
    timer = 0
    if (idleHandle) {
      if (typeof cancelIdleCallback === "function") cancelIdleCallback(idleHandle)
      idleHandle = 0
    }
    ro?.disconnect()
    ro = null
  }

  function startRuntime() {
    const token = ++restartToken
    stopRuntime()
    if (precompiled) return
    queueMicrotask(() => {
      if (token !== restartToken || precompiled) return
      if (renderMode === "static") {
        // Defer decorative paint to idle so it never blocks first contentful paint.
        // timeout ensures the callback fires even under heavy load (W3C spec).
        // Safari fallback: setTimeout(0) when requestIdleCallback is unavailable.
        if (typeof requestIdleCallback === "function") {
          idleHandle = requestIdleCallback(
            () => {
              idleHandle = 0
              if (token !== restartToken || precompiled) return
              paint()
            },
            { timeout: 2000 },
          )
        } else {
          timer = window.setTimeout(() => {
            if (token !== restartToken || precompiled) return
            paint()
          })
        }
      } else {
        // Live mode: paint immediately — interactive surfaces need to appear instantly.
        timer = window.setTimeout(() => {
          paint()
          if (typeof ResizeObserver !== "undefined") {
            ro = new ResizeObserver(paint)
            if (wrapEl) ro.observe(wrapEl)
          }
        })
      }
    })
  }

  onMount(() => {
    startRuntime()
    return () => {
      restartToken += 1
      stopRuntime()
    }
  })
  onChange(() => [precompiled, renderMode], startRuntime)
  onChange(
    () => [effFrom, effTo, effDirection, effCell, effOpacity, effBloom, effMaxCols, effMaxRows, seed, screen?.()],
    paint,
  )
</script>

<div
  bind:this={wrapEl}
  aria-hidden="true"
  class={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}
>
  {#if precompiled}<img
      src={precompiled}
      alt=""
      class="absolute inset-0 h-full w-full object-fill"
      style:image-rendering="pixelated"
    />{#if bloomStyle}<img
        src={precompiled}
        alt=""
        class="absolute inset-0 h-full w-full object-fill"
        style={styleText(bloomLayerStyle(bloomStyle))}
      />{/if}{:else}<canvas bind:this={canvasEl} class="absolute inset-0 h-full w-full" style:image-rendering="pixelated"
    ></canvas>{#if bloomStyle}<canvas bind:this={bloomEl} class="absolute inset-0 h-full w-full" style={styleText(bloomLayerStyle(bloomStyle))}
      ></canvas>{/if}{/if}
</div>
