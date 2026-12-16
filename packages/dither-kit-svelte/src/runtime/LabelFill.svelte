<!-- A labelled fill printed by the stylesheet (badge, toggle, toggle group,
  button): its layers as tone classes and custom properties, rendered on the
  server, with no canvas and no paint. The engine's `labelPaint` says what
  each layer prints; a fill with states (the button's hover and press) hands
  one paint a state, and `engine/fill-layers.css` moves between them on
  `:hover` and `:active`, a tile and an ink at a time. -->
<script lang="ts" module>
  import type { LabelLayer, LabelPaint } from "@dither-ui/kit/engine/label-fill.ts"

  export type LabelFillProps = {
    /** The fill at `rows` cells tall: at rest, then (a key's) hovered and
     * pressed. */
    paint: (rows: number) => LabelPaint[]
    /** The box's height at rest in CSS px: its rows until the box reports. */
    height: number
    /** CSS px a cell. */
    cell?: number
    /** More custom properties for the fill (a glow's). */
    style?: Record<string, string>
  }

  /** A layer's custom properties in state `n` (0 at rest): its ink, shift and
   * tile, or its image. */
  function layerVars(layer: LabelLayer, n: number): Record<string, string> {
    const at = (name: string) => (n ? `--dk-${name}-${n}` : `--dk-${name}`)
    if (layer.kind === "image") return { [at("img")]: `url("${layer.src}")` }
    const vars: Record<string, string> = { [at("ink")]: layer.ink }
    // At rest a tile a class holds needs no property; a state names its own.
    if (n || !layer.tone) vars[at("tile")] = layer.tile
    if (n || layer.tone?.x) vars[at("x")] = String(layer.tone?.x ?? 0)
    if (n || layer.tone?.y) vars[at("y")] = String(layer.tone?.y ?? 0)
    return vars
  }

  /** Custom properties as an inline style. */
  const css = (vars: Record<string, string>) =>
    Object.entries(vars)
      .map(([k, v]) => `${k}: ${v}`)
      .join("; ")
</script>

<script lang="ts">
  import { onMount } from "svelte"
  import { labelRows } from "@dither-ui/kit/engine/label-fill.ts"
  import { watchSize } from "@dither-ui/kit/engine/size-watch.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import "@dither-ui/kit/engine/tones.css"
  import "@dither-ui/kit/engine/fill-layers.css"

  let { paint, height: restHeight, cell: cellProp, style }: LabelFillProps = $props()

  const cell = $derived(cellProp ?? 2)
  // A gradient's density runs down its rows, so it is printed for the rows
  // the box holds, square cells from the top: the rows its height at rest
  // gives, then the rows its observer reports (no layout read, no paint),
  // whatever it prints now: a variant changed in place prints as fresh.
  let height = $state<number>()
  const rows = $derived(labelRows(height ?? restHeight, cell))
  const states = $derived(paint(rows))
  const rest = $derived(states[0]!)
  let el: HTMLSpanElement
  onMount(() => {
    const watch = watchSize(el, (entry) => {
      const size = entry?.borderBoxSize?.[0]?.blockSize
      if (size) height = size
    })
    return watch.stop
  })
  const vars = $derived.by(() => {
    const out: Record<string, string> = { "--dk-rows": String(rows) }
    states.forEach((p, n) => (out[n ? `--dk-edge-${n}` : "--dk-edge"] = p.edge))
    if (cellProp !== undefined) out["--dk-cell"] = `${cellProp}px`
    return { ...out, ...style }
  })
</script>

<span
  bind:this={el}
  aria-hidden="true"
  class="dk-label-fill"
  data-edge={rest.over ? "over" : "replace"}
  data-states={states.length > 1 ? "" : undefined}
  style={css(vars)}
>
  {#each rest.layers as layer, i (i)}
    <span
      class={cn("dk-label-layer", layer.names)}
      style={css(Object.assign({}, ...states.map((p, n) => layerVars(p.layers[i]!, n))))}
    ></span>
  {/each}
  <span class="dk-label-edge"></span>
</span>
