<!-- GLSL printed through the kit's Bayer raster: a Shadertoy `mainImage` or
  a raw `main`, inline or by URL, compiled in an offscreen WebGL context at
  the cell resolution, run on the kit clock with other surfaces bound as
  its channels, and its readback dithered. -->
<script lang="ts">
  import { onMount, untrack } from "svelte"
  import type { PixelColor } from "@dither-ui/kit/engine/pixel.ts"
  import type { DitherRenderMode } from "@dither-ui/kit/engine/precompile.ts"
  import {
    createShaderLoader,
    createShaderPass,
    shaderDither,
    shaderNote,
    type ShaderState,
    type ShaderStatus,
  } from "@dither-ui/kit/engine/shader-pass.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import { useDitherMatrix } from "../runtime/screen.svelte"
  import { onChange, useDitherBackground } from "../runtime/surface.svelte"
  import type { DitherShaderProps } from "./props"

  const MAX_COLS = 480
  const MAX_ROWS = 320

  let {
    src = "",
    source = "",
    channels,
    color = "blue" as PixelColor,
    colors,
    mono = false,
    dither = 1,
    levels = 2,
    shade = 0,
    speed = 1,
    seed,
    cell = 3,
    interactive = true,
    label = "Shader",
    dpr,
    frameRate = 0,
    paused = false,
    renderMode = "live" as DitherRenderMode,
    class: className,
    ref,
  }: DitherShaderProps = $props()

  let wrap: HTMLDivElement | undefined = $state()
  let canvas: HTMLCanvasElement | undefined = $state()
  let code = $state("")
  let status = $state<ShaderStatus>("ready")
  let problem = $state("")
  const note = $derived(shaderNote(status, problem))
  const held: ShaderState = {
    status: () => status,
    say(next, why) {
      status = next
      if (why !== undefined) problem = why
    },
    code: () => code,
    setCode: (next) => (code = next),
  }

  // ---- source -------------------------------------------------------------------

  const loader = createShaderLoader(held)
  const from = () => ({ source, src, seed })
  const load = () => loader.load(from())

  // What is at hand is taken while rendering, so a server prints the same
  // state; a file is fetched once mounted.
  untrack(() => {
    if (!loader.inline(from())) status = "loading"
  })
  onMount(() => {
    if (status === "loading") load()
  })
  onChange(() => [source, src, seed], load)

  // ---- the GPU half ---------------------------------------------------------------

  const matrix = useDitherMatrix(() => seed)
  const ditherOptions = $derived(shaderDither(matrix(), { dither, levels, mono, color, shade, colors }))
  const pass = createShaderPass(held, {
    paused: () => paused,
    speed: () => speed,
    channels: () => channels,
    color: () => color,
    seed: () => seed,
    dither: () => ditherOptions,
    interactive: () => interactive,
  })

  onMount(() => {
    pass.watch(wrap)
    return () => {
      loader.stop()
      pass.dispose()
    }
  })

  const surface = useDitherBackground({
    wrap: () => wrap ?? null,
    canvas: () => canvas ?? null,
    cell: () => Math.max(1, cell),
    maxCols: MAX_COLS,
    maxRows: MAX_ROWS,
    dpr: () => dpr,
    paused: () => paused,
    renderMode: () => renderMode,
    precompiled: () => undefined,
    restart: () => [
      renderMode,
      dpr,
      cell,
      code,
      seed,
      color,
      colors,
      mono,
      dither,
      levels,
      shade,
      speed,
      channels,
    ],
    // What a paint reads beyond the restart: its status (set as the GPU
    // turns out missing) and the print screen.
    reads: () => [status, ditherOptions],
    frameRate: () => frameRate,
    render: pass.draw,
  })

  untrack(() => ref?.({ surface }))
</script>

<div
  bind:this={wrap}
  role="img"
  aria-label={label}
  data-state={status}
  class={cn("relative block h-full w-full overflow-hidden", className)}
  onpointerdown={(e) => pass.press(wrap, e)}
  onpointermove={(e) => pass.move(wrap, e)}
  onpointerup={pass.release}
  onpointercancel={pass.release}
  onpointerleave={pass.release}
  ><canvas bind:this={canvas} class="absolute inset-0 h-full w-full" style="image-rendering: pixelated"></canvas
  >{#if note}<p
      class="absolute inset-x-0 bottom-2 px-2 text-center font-mono text-[10px] break-words text-muted-foreground"
      aria-live="polite"
    >
      {note}
    </p>{/if}</div
>
