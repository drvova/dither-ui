<!-- A model file or a GLSL-free scene printed through the kit's Bayer raster:
  loaded by URL or inline, played on the kit clock, orbited by a drag or
  the arrow keys, rasterized on the CPU (byte-exact) or on the GPU (Threlte,
  for big meshes), then dithered by one pass both engines feed. -->
<script lang="ts">
  import { onMount, untrack } from "svelte"
  import { type Assembly, type AssemblyState, createAssembly } from "@dither-ui/kit/engine/assemble.ts"
  import { directedTime, isDirected } from "@dither-ui/kit/engine/clock.ts"
  import { createGl, type GlHandle, rasterOf } from "@dither-ui/kit/engine/gl.ts"
  import { externalResources, formatOf, parseWorld, type ModelFormat } from "@dither-ui/kit/engine/models.ts"
  import { clamp01, fillOf, type PixelBloomInput, type PixelColor, pixelBloomStyle } from "@dither-ui/kit/engine/pixel.ts"
  import type { DitherRenderMode } from "@dither-ui/kit/engine/precompile.ts"
  import type { RasterBuffer } from "@dither-ui/kit/engine/raster.ts"
  import {
    cameraOf,
    createWorldTarget,
    paintMaterial,
    paintTarget,
    rasterizeWorld,
    sampleWorld,
    type World,
    type WorldStyle,
    type WorldTarget,
    type WorldView,
  } from "@dither-ui/kit/engine/world.ts"
  import { createWorldMaterial, type WorldGpu, type WorldMaterial } from "@dither-ui/kit/engine/world-gl.ts"
  import { offloadWorld, spawnWorldWorker } from "@dither-ui/kit/engine/world-offload.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import { useDitherMatrix } from "../runtime/screen.svelte"
  import { useDitherBackground } from "../runtime/surface.svelte"
  import type { DitherWorldProps } from "./props"
  import { createThrelteWorldGpu } from "./threlte-gpu"

  const MAX_COLS = 480
  const MAX_ROWS = 320
  /** Above this many triangles "auto" prefers the GPU engine. */
  const GPU_FROM = 40000

  let {
    src = "",
    source = "",
    format = "auto" as ModelFormat | "auto",
    up = "auto",
    engine = "auto",
    color = "blue" as PixelColor,
    colors,
    dither = 1,
    material = false,
    wire = false,
    shader = "",
    channels,
    grain = 0,
    grainScale = 4,
    bloom = "off" as PixelBloomInput,
    animate = true,
    time,
    seed,
    cell = 3,
    autoRotate = 12,
    yaw,
    pitch,
    zoom,
    fov = 40,
    shade = 0.18,
    fog = 0.3,
    interactive = true,
    build = 1,
    scatter = 0,
    heat = "orange" as PixelColor,
    nudge = false,
    label = "3D model",
    dpr,
    frameRate = 0,
    paused = false,
    renderMode = "live" as DitherRenderMode,
    class: className,
    ref,
  }: DitherWorldProps = $props()

  let wrap: HTMLDivElement | undefined = $state()
  // Keyboard focus draws a ring over the canvases (an outline sits under
  // them, and the well around a world clips an outer one).
  let ring = $state(false)
  let canvas: HTMLCanvasElement | undefined = $state()
  let glow: HTMLCanvasElement | undefined = $state()
  let world = $state.raw<World | null>(null)
  let status = $state<"ready" | "loading" | "empty" | "error">("ready")
  let engineUsed = $state<"cpu" | "gpu">("cpu")
  let gpuProblem = $state("")
  let materialProblem = $state("")
  const note = $derived(
    status === "loading"
      ? "loading model"
      : status === "error"
        ? "could not load the model"
        : status === "empty"
          ? "no geometry"
          : engine === "gpu" && gpuProblem
            ? gpuProblem
            : shader && materialProblem
              ? materialProblem
              : "",
  )

  // ---- loading ----------------------------------------------------------------

  let ctl: AbortController | null = null
  const upOf = () => (up === "auto" ? undefined : up)

  function setWorld(w: World) {
    world = w
    status = w.meshes.length || w.splats?.count ? "ready" : "empty"
  }

  function fail() {
    world = null
    status = "error"
  }

  async function fetchModel(url: string, signal: AbortSignal): Promise<World> {
    const head = await fetch(url, { signal })
    if (!head.ok) throw new Error(String(head.status))
    const bytes = await head.arrayBuffer()
    const fmt = format === "auto" ? (formatOf(url) ?? "auto") : format
    const resources: Record<string, ArrayBuffer> = {}
    const base = typeof location !== "undefined" ? new URL(url, location.href) : new URL(url)
    await Promise.all(
      externalResources(bytes, fmt).map(async (uri) => {
        try {
          const r = await fetch(new URL(uri, base).href, { signal })
          if (r.ok) resources[uri] = await r.arrayBuffer()
        } catch {
          // A missing side file costs its colours or buffers, not the model.
        }
      }),
    )
    return parseWorld(bytes, fmt, { up: upOf(), resources })
  }

  /** The model that needs no fetch (inline, or the sample); false when it has
   * to be fetched. */
  function inline(): boolean {
    if (source || !src) {
      try {
        if (source) setWorld(parseWorld(source, format, { up: upOf() }))
        else setWorld(parseWorld(sampleWorld(seed ?? 0), "vrml"))
      } catch {
        fail()
      }
      return true
    }
    return false
  }

  function load() {
    ctl?.abort()
    ctl = null
    if (inline()) return
    if (typeof fetch !== "function") return fail()
    const c = new AbortController()
    ctl = c
    status = "loading"
    fetchModel(src, c.signal)
      .then((w) => {
        if (!c.signal.aborted) setWorld(w)
      })
      .catch(() => {
        if (!c.signal.aborted) fail()
      })
  }

  // What is at hand is parsed while rendering, so a server prints the same
  // state; a file is fetched once mounted.
  untrack(() => {
    if (!inline()) status = "loading"
  })
  onMount(() => {
    if (status === "loading") load()
  })
  // Loaded again when where the model comes from changes to a new value.
  let from = untrack(() => [source, src, format, up, seed])
  $effect(() => {
    const now = [source, src, format, up, seed]
    if (now.every((x, i) => Object.is(x, from[i]))) return
    from = now
    untrack(load)
  })

  // ---- the camera -------------------------------------------------------------

  /** Where the file's Viewpoint stood, as orbit angles, when the props leave it open. */
  const pose = $derived.by(() => {
    const w = world
    const vp = w?.viewpoint
    if (!w || !vp) return { yaw: 30, pitch: 20, zoom: 1 }
    const dx = vp.position[0] - w.center[0]
    const dy = vp.position[1] - w.center[1]
    const dz = vp.position[2] - w.center[2]
    const d = Math.hypot(dx, dy, dz)
    if (d < 1e-6) return { yaw: 30, pitch: 20, zoom: 1 }
    const f = (Math.min(150, Math.max(5, fov)) * Math.PI) / 180
    return {
      yaw: (Math.atan2(-dx, dz) * 180) / Math.PI,
      pitch: (Math.asin(Math.max(-1, Math.min(1, dy / d))) * 180) / Math.PI,
      zoom: Math.max(0.3, Math.min(4, ((w.radius / Math.sin(f / 2)) * 1.08) / d)),
    }
  })

  /** Pointer and keyboard orbit, added on top of the props. */
  let orbit = $state.raw({ yaw: 0, pitch: 0 })

  const viewAt = (clock: number): WorldView => ({
    yaw: (yaw ?? pose.yaw) + orbit.yaw + autoRotate * clock,
    pitch: Math.max(-89, Math.min(89, (pitch ?? pose.pitch) + orbit.pitch)),
    zoom: zoom ?? pose.zoom,
    fov,
    time: animate ? (time ?? clock) : 0,
  })

  const matrix = useDitherMatrix(() => seed)
  const style: WorldStyle = $derived({
    fill: fillOf(color),
    matrix: matrix(),
    shade: clamp01(shade),
    material,
    wire,
    fog: clamp01(fog),
    ramp: colors && colors.length >= 2 ? colors.map(fillOf) : null,
    dither: clamp01(dither),
    grain: clamp01(grain),
    grainScale: Math.max(0.1, grainScale),
    seed: seed ?? 0,
  })

  const bloomStyle = $derived(pixelBloomStyle(bloom))

  let drag: { id: number; x: number; y: number } | null = null
  /** Where a pointer passes over the model, 0-1 across the box; null when away. */
  let hover: { x: number; y: number } | null = null

  function onHover(e: PointerEvent) {
    const r = wrap?.getBoundingClientRect()
    hover =
      r && r.width > 0 && r.height > 0 ? { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height } : null
  }

  function onLeave() {
    hover = null
  }

  function onDown(e: PointerEvent) {
    if (!interactive || e.button !== 0) return
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY }
    wrap?.setPointerCapture?.(e.pointerId)
  }

  function onMove(e: PointerEvent) {
    if (nudge) onHover(e)
    if (!drag || e.pointerId !== drag.id) return
    // A drag across the whole width turns half a revolution.
    const k = 180 / Math.max(1, wrap?.getBoundingClientRect().width ?? 320)
    const by = { x: e.clientX - drag.x, y: e.clientY - drag.y }
    orbit = { yaw: orbit.yaw + by.x * k, pitch: orbit.pitch + by.y * k }
    drag.x = e.clientX
    drag.y = e.clientY
  }

  function onUp(e: PointerEvent) {
    if (drag?.id === e.pointerId) drag = null
  }

  function onKey(e: KeyboardEvent) {
    if (!interactive) return
    const step = e.shiftKey ? 30 : 10
    if (e.key === "ArrowLeft") orbit = { ...orbit, yaw: orbit.yaw - step }
    else if (e.key === "ArrowRight") orbit = { ...orbit, yaw: orbit.yaw + step }
    else if (e.key === "ArrowUp") orbit = { ...orbit, pitch: orbit.pitch + step }
    else if (e.key === "ArrowDown") orbit = { ...orbit, pitch: orbit.pitch - step }
    else if (e.key === "Home") orbit = { yaw: 0, pitch: 0 }
    else return
    e.preventDefault()
  }

  // ---- the engines --------------------------------------------------------------

  let target: WorldTarget | null = null
  let gl: GlHandle | null | undefined
  let gpu: WorldGpu | null = null
  let materialPass: WorldMaterial | null = null
  /** Bumps as the GPU engine stands (or turns out unable to), so a held
   * frame the CPU printed meanwhile is printed again. */
  let gpuStood = $state(0)

  /** The model taken apart into its pieces, made once per model and heat
   * when a build, a scatter or a nudge asks for it. */
  let assembly: { of: World; heat: string; seed: number; a: Assembly } | null = null
  const assembling = () => build < 1 || scatter > 0 || nudge
  function assemblyOf(w: World): Assembly {
    const h = String(heat)
    const s = seed ?? 0
    if (!assembly || assembly.of !== w || assembly.heat !== h || assembly.seed !== s)
      assembly = { of: w, heat: h, seed: s, a: createAssembly(w, fillOf(heat), s) }
    return assembly.a
  }

  /** The material pass's WebGL context, made when a material first asks. */
  const glHandle = () => (gl === undefined ? (gl = createGl()) : gl)

  const triangles = (w: World) => w.meshes.reduce((n, m) => n + (m.kind === "faces" ? m.indices.length / 3 : 0), 0)

  function wantsGpu(w: World): boolean {
    if (engine === "cpu") return false
    if (engine === "gpu") return true
    return triangles(w) >= GPU_FROM
  }

  /** The build's state at this paint, null for the model whole and still. */
  function stateFor(cols: number, rows: number): AssemblyState | null {
    if (!assembling()) return null
    const push =
      nudge && hover ? { x: hover.x * cols, y: hover.y * rows, radius: Math.min(cols, rows) * 0.22, amount: 1 } : null
    return { build, scatter, nudge: push }
  }

  // The CPU engine's plain case (no GPU, no GLSL material, no channels, not
  // directed, running) paints in a worker (`world-offload.ts`): the page shows
  // its latest moment and asks for the one due at the next paint.
  const offload = offloadWorld(spawnWorldWorker)
  const offloadable = (w: World) => !wantsGpu(w) && !shader && !channels?.length && !isDirected() && !paused

  function render(buffer: RasterBuffer, clock: number, dt: number) {
    const w = world
    if (!w) {
      buffer.data.fill(0)
      return
    }
    if (!offloadable(w)) return paint(buffer, w, clock, dt)
    const step = frameRate > 0 ? 1 / frameRate : 1 / 30
    offload.paint(
      buffer,
      {
        world: w,
        view: viewAt(clock + step),
        state: stateFor(buffer.width, buffer.height),
        heat: fillOf(heat),
        seed: seed ?? 0,
        dt: step,
        style,
      },
      () => paint(buffer, w, clock, dt),
    )
    engineUsed = "cpu"
  }

  /** Paint the moment here, on whichever engine the model wants. */
  function paint(buffer: RasterBuffer, model: World, clock: number, dt: number) {
    let w = model
    const v = viewAt(clock)
    const st = style
    const state = stateFor(buffer.width, buffer.height)
    if (state) w = assemblyOf(w).frame(v, cameraOf(w, v, buffer.width, buffer.height), state, dt)
    if (!target || target.width !== buffer.width || target.height !== buffer.height)
      target = createWorldTarget(buffer.width, buffer.height)
    let drawn = false
    if (wantsGpu(w)) {
      gpu = gpu ?? createThrelteWorldGpu(() => gpuStood++)
      drawn = gpu.rasterize(w, v, target, st)
      gpuProblem = drawn ? "" : gpu.problem()
    }
    if (!drawn) rasterizeWorld(w, v, target, st)
    engineUsed = drawn ? "gpu" : "cpu"
    const moment = directedTime()
    if (shader) {
      const h = glHandle()
      const rgba = h
        ? (materialPass = materialPass ?? createWorldMaterial(h)).shade(shader, target, w, v, {
            time: v.time ?? 0,
            color: fillOf(color),
            seed: seed ?? 0,
            channels,
            moment,
          })
        : null
      materialProblem = rgba
        ? ""
        : h
          ? materialPass?.problem() || "the material did not compile"
          : "WebGL is not available"
      if (rgba) {
        paintMaterial(buffer, target, w, v, st, rgba)
        return
      }
    }
    // The first channel is the model's skin: sampled per cell through the uvs.
    const texture = channels?.length ? rasterOf(channels[0], moment) : null
    paintTarget(buffer, target, w, v, texture ? { ...st, texture } : st)
  }

  function afterPaint(painted: HTMLCanvasElement) {
    // The glow canvas is there only while there is a glow.
    const layer = bloomStyle ? glow : undefined
    const ctx = layer?.getContext("2d")
    if (!layer || !ctx) return
    if (layer.width !== painted.width || layer.height !== painted.height) {
      layer.width = painted.width
      layer.height = painted.height
    }
    ctx.clearRect(0, 0, layer.width, layer.height)
    ctx.drawImage(painted, 0, 0)
  }

  onMount(() => () => {
    ctl?.abort()
    offload.stop()
    // The material pass's context first: losing it frees what the pass made
    // on it, so the pass deletes nothing one by one (see `GlHandle.dispose`).
    gl?.dispose()
    gl = null
    gpu?.dispose()
    gpu = null
    materialPass?.dispose()
    materialPass = null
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
      world,
      orbit.yaw,
      orbit.pitch,
      engine,
      yaw,
      pitch,
      zoom,
      fov,
      color,
      colors,
      dither,
      seed,
      shade,
      fog,
      grain,
      grainScale,
      material,
      wire,
      shader,
      bloom,
      animate,
      time,
      channels,
      // Read every frame; in the restart too, so a still surface repaints them.
      build,
      scatter,
      heat,
      nudge,
    ],
    // Everything else a paint reads restarts it.
    reads: () => gpuStood,
    frameRate: () => frameRate,
    staticClock: 0,
    render,
    afterPaint,
  })

  untrack(() => ref?.({ surface }))

  const glowCss = (b: NonNullable<ReturnType<typeof pixelBloomStyle>>) =>
    [
      ["filter", b.filter],
      ["opacity", b.opacity],
      ["mix-blend-mode", b.mixBlendMode],
      ["image-rendering", b.imageRendering],
    ]
      .filter(([, v]) => v !== undefined)
      .map(([k, v]) => `${k}: ${v}`)
      .join("; ")
</script>

<!-- An image the reader turns: named as one, focusable so the arrow keys
  orbit it, as its Solid twin. -->
<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
<div
  bind:this={wrap}
  role="img"
  aria-label={label}
  tabindex={interactive ? 0 : undefined}
  data-state={status}
  data-engine={engineUsed}
  class={cn(
    "relative block h-full w-full select-none overflow-hidden",
    interactive && "cursor-grab outline-none active:cursor-grabbing",
    className,
  )}
  style={interactive ? "touch-action: pan-y" : undefined}
  onpointerdown={onDown}
  onpointermove={onMove}
  onpointerup={onUp}
  onpointercancel={onUp}
  onpointerleave={onLeave}
  onkeydown={onKey}
  onfocus={(e) => (ring = e.currentTarget.matches(":focus-visible"))}
  onblur={() => (ring = false)}
>
  <!-- The layers stand edge to edge, no text between them, as in the Solid twin. -->
  <canvas bind:this={canvas} class="absolute inset-0 h-full w-full" style="image-rendering: pixelated"></canvas>{#if bloomStyle}
    <canvas
      bind:this={glow}
      aria-hidden="true"
      class="pointer-events-none absolute inset-0 h-full w-full"
      style={glowCss(bloomStyle)}
    ></canvas>
  {/if}{#if note}
    <p
      class="absolute inset-x-0 bottom-2 px-2 text-center font-mono text-[10px] break-words text-muted-foreground"
      aria-live="polite"
    >
      {note}
    </p>
  {/if}{#if ring}
    <span aria-hidden="true" class="pointer-events-none absolute inset-0 ring-2 ring-foreground/60 ring-inset"></span>
  {/if}
</div>
