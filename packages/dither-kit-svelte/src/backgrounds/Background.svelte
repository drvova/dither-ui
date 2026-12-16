<!-- A generative background: its spec bound to the surface loop, painted
  on a canvas filling its box, or the precompiled image in its place. -->
<script lang="ts" generics="P extends BackgroundOptions, D, Params">
  import { precompiledSrc, type DitherRenderMode } from "@dither-ui/kit/engine/precompile.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { Classed } from "../runtime/props"
  import { useDitherMatrix, useScreen } from "../runtime/screen.svelte"
  import { useDitherBackground } from "../runtime/surface.svelte"
  import { onMount } from "svelte"
  import { resolved, type BackgroundOptions, type BackgroundSpec, type Pointer, type Resolved, type Styles } from "./spec"

  let { spec, props }: { spec: BackgroundSpec<P, D, Params>; props: Classed<P> } = $props()

  // A component's spec is fixed for its life, and `props` is one object
  // whose every read tracks that prop: neither is read again.
  // svelte-ignore state_referenced_locally
  const fixed = spec
  // svelte-ignore state_referenced_locally
  const p = resolved(props, { paused: false, frameRate: 0, renderMode: "live", ...fixed.defaults }) as Resolved<P, D> &
    BackgroundOptions & { paused: boolean; renderMode: DitherRenderMode }
  const screen = useScreen()
  const precompiled = $derived(precompiledSrc(props.precompiled))
  const params = $derived(fixed.params(p, { screen: screen?.() ?? null }))
  const matrix = useDitherMatrix(() => p.seed)

  let wrap: HTMLDivElement | undefined = $state()
  let canvas: HTMLCanvasElement | undefined = $state()
  // Where the window's pointer is over the canvas, and where the paint is
  // told it is: the same unless the spec eases one toward the other.
  const target: Pointer = { x: 0.5, y: 0.5 }
  const pointer: Pointer = { x: 0.5, y: 0.5 }
  const follow = fixed.pointer
  function follows(dt: number): Pointer | null {
    if (!follow) return null
    const tau = follow.dampening?.(p) ?? 0
    if (tau <= 0 || dt <= 0) {
      pointer.x = target.x
      pointer.y = target.y
    } else {
      const k = 1 - Math.exp(-dt / tau)
      pointer.x += (target.x - pointer.x) * k
      pointer.y += (target.y - pointer.y) * k
    }
    return follow.follows(p) ? pointer : null
  }
  onMount(() => {
    if (!follow) return
    const move = (e: PointerEvent) => {
      const r = canvas?.getBoundingClientRect()
      if (!r || r.width <= 0 || r.height <= 0) return
      target.x = (e.clientX - r.left) / r.width
      target.y = (e.clientY - r.top) / r.height
    }
    window.addEventListener("pointermove", move, { passive: true })
    return () => window.removeEventListener("pointermove", move)
  })

  const styles = $derived(fixed.styles?.(p) ?? { wrap: {}, art: { "mix-blend-mode": p.mixBlendMode } })
  const css = (s: Styles) =>
    Object.entries(s)
      .filter(([, v]) => v !== undefined)
      .map(([k, v]) => `${k}: ${v}`)
      .join("; ")
  const art = $derived(css({ "image-rendering": "pixelated", ...styles.art }))

  const cell = fixed.cell
  useDitherBackground({
    wrap: () => wrap ?? null,
    canvas: () => canvas ?? null,
    cell: typeof cell === "number" ? cell : () => cell(p),
    maxCols: fixed.maxCols,
    maxRows: fixed.maxRows,
    dpr: () => (fixed.dpr ? fixed.dpr(p) : p.dpr),
    paused: () => (fixed.paused ? fixed.paused(p) : p.paused),
    timeScale: fixed.timeScale ? () => fixed.timeScale!(p) : undefined,
    staticClock: fixed.staticClock,
    frameRate: () => p.frameRate,
    renderMode: () => p.renderMode,
    precompiled: () => precompiled,
    restart: () => [p.seed, p.renderMode, precompiled, p.dpr, ...(fixed.restart?.(p, params) ?? [])],
    reads: () => [params, matrix(), follow?.follows(p), follow?.dampening?.(p)],
    render: (buffer, clock, dt, elapsed) => fixed.paint(buffer, params, clock, matrix(), dt, elapsed, follows(dt)),
  })
</script>

<div
  bind:this={wrap}
  aria-hidden="true"
  class={cn("relative block h-full w-full overflow-hidden", props.class)}
  style={css(styles.wrap) || undefined}
>
  {#if precompiled}
    <img
      src={precompiled}
      alt=""
      class="absolute inset-0 h-full w-full object-fill"
      style={art}
    />
  {:else}
    <canvas
      bind:this={canvas}
      class="absolute inset-0 h-full w-full"
      style={art}
    ></canvas>
  {/if}
</div>
