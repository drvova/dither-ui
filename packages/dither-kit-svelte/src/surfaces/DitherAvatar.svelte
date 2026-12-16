<!-- A generative avatar (`role="img"`): a mirrored pattern of cells seeded by
  the name (or drawn, `pattern`), each cell dithered at `cellPx` backing
  pixels, entering cell by cell through the threshold matrix; still, one
  frame printed as an image. -->
<script lang="ts">
  import { avatarFrame, avatarModel, paintAvatar } from "@dither-ui/kit/engine/avatar.ts"
  import { onMount } from "svelte"
  import { kitFromSeed } from "@dither-ui/kit/engine/dither-paint.ts"
  import { bloomLayerStyle, type PixelBloomInput, pixelBloomStyle, styleText } from "@dither-ui/kit/engine/pixel.ts"
  import { rasterSrc } from "@dither-ui/kit/engine/png.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import { useDitherMatrix } from "../runtime/screen.svelte"
  import { onChange } from "../runtime/surface.svelte"
  import type { DitherAvatarProps } from "./props"

  let {
    name,
    color,
    size,
    hue,
    mirror = "auto",
    grid = 8,
    pattern,
    cellPx = 4,
    density = 0,
    offTier = 0.35,
    seed,
    animate = true,
    bloom,
    animationDuration = 600,
    replayToken = 0,
    class: className,
  }: DitherAvatarProps = $props()

  const s = $derived(seed !== undefined ? kitFromSeed(seed) : null)
  const effHue = $derived(hue ?? s?.hue)
  const effBloom = $derived<PixelBloomInput>(bloom ?? (seed !== undefined ? seed : "off"))
  const matrix = useDitherMatrix(() => seed)

  let canvas: HTMLCanvasElement | undefined = $state()
  let bloomCanvas: HTMLCanvasElement | undefined = $state()
  const bloomStyle = $derived(pixelBloomStyle(effBloom))

  const model = () => avatarModel(name, color ?? effHue, mirror, grid, pattern)
  const opts = () => ({ cellPx, boost: density, offTier })
  // An avatar that does not enter is one frame known at render: printed once
  // at a pixel a backing cell (on the server too) and scaled crisp, no canvas.
  const still = $derived(animate ? undefined : rasterSrc(avatarFrame(model(), matrix(), 1, opts())))

  let teardown: (() => void) | undefined
  function paint() {
    teardown?.()
    teardown = undefined
    if (!canvas || still) return
    teardown = paintAvatar(canvas, bloomStyle ? (bloomCanvas ?? null) : null, model(), matrix(), {
      duration: animationDuration,
      ...opts(),
    })
  }

  onMount(() => {
    paint()
    return () => teardown?.()
  })
  onChange(
    () => [
      name,
      color,
      hue,
      mirror,
      grid,
      cellPx,
      density,
      offTier,
      animate,
      animationDuration,
      replayToken,
      bloom,
      pattern,
      seed,
      matrix(),
    ],
    paint,
  )
</script>

<div
  role="img"
  aria-label={`${name} avatar`}
  class={cn("relative", className)}
  style={size != null ? `width: ${size}px; height: ${size}px` : undefined}
>
  {#if still}<img src={still} alt="" class="absolute inset-0 h-full w-full" style:image-rendering="pixelated" />{#if bloomStyle}<img
        src={still}
        alt=""
        class="pointer-events-none absolute inset-0 h-full w-full"
        style={styleText(bloomLayerStyle(bloomStyle))}
      />{/if}{:else}<canvas bind:this={canvas} class="absolute inset-0 h-full w-full" style:image-rendering="pixelated"
    ></canvas>{#if bloomStyle}<canvas
        bind:this={bloomCanvas}
        class="pointer-events-none absolute inset-0 h-full w-full"
        style={styleText(bloomLayerStyle(bloomStyle))}
      ></canvas>{/if}{/if}
</div>
