<!-- An image ordered-dithered into chunky cells (`engine/image.ts` owns the
  print and its runtime; this binds them to the component's life). -->
<script lang="ts">
  import { onMount } from "svelte"
  import {
    ditherImageRuntime,
    ditherImageSettings,
    type DitherImageOptions,
    type DitherImageState,
  } from "@dither-ui/kit/engine/image.ts"
  import { precompiledSrc } from "@dither-ui/kit/engine/precompile.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { Classed } from "./runtime/props"
  import { useDitherMatrix } from "./runtime/screen.svelte"

  let {
    src,
    alt = "",
    cell,
    focusY,
    fade,
    seed,
    renderMode = "live",
    maxCols,
    maxRows,
    precompiled: precompiledProp,
    class: className,
  }: Classed<DitherImageOptions> = $props()
  const settings = $derived(ditherImageSettings({ cell, focusY, fade, seed, renderMode, maxCols, maxRows }))
  const matrix = useDitherMatrix(() => seed)
  const precompiled = $derived(precompiledSrc(precompiledProp))
  const shown: DitherImageState = $derived({
    src,
    precompiled: !!precompiled,
    renderMode,
    settings,
    matrix: matrix(),
  })

  let wrap: HTMLDivElement | undefined = $state()
  let canvas: HTMLCanvasElement | undefined = $state()
  const runtime = ditherImageRuntime({ box: () => wrap, canvas: () => canvas })
  let mounted = false
  onMount(() => {
    runtime.mount(shown)
    mounted = true
    return runtime.dispose
  })
  $effect(() => {
    const next = shown
    if (mounted) runtime.update(next)
  })
</script>

<div
  bind:this={wrap}
  role={alt ? "img" : undefined}
  aria-label={alt || undefined}
  aria-hidden={alt ? undefined : "true"}
  class={cn("relative overflow-hidden", className)}
>
  {#if precompiled}
    <img
      src={precompiled}
      {alt}
      class="absolute inset-0 h-full w-full object-cover"
      style:image-rendering="pixelated"
    />
  {:else}
    <canvas bind:this={canvas} class="absolute inset-0 h-full w-full" style:image-rendering="pixelated"></canvas>
  {/if}
</div>
