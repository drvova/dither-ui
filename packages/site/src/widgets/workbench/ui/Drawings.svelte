<!--
  The annotations' own drawings, in the overlay's SVG layer (exported with
  the notes and pins): arrows, ink (a filled outline that swells and thins)
  and marker strokes.
-->
<svelte:options namespace="svg" />

<script lang="ts">
  import { arrowPaths, centerline, inkOutline } from "@/widgets/workbench/model/ink"
  import { useBench } from "../context"
  import "./Ink.css"

  const b = useBench()
  const arrows = $derived(b.ws().arrows.map((a) => ({ ...a, ...arrowPaths(a.from, a.to, a.width) })))
  const strokes = $derived(
    b.ws().strokes.map((s) => ({ ...s, d: s.kind === "ink" ? inkOutline(s.points, s.width) : centerline(s.points) })),
  )
</script>

<g class="ink-scope"
  >{#each strokes as s (s.id)}{#if s.kind === "ink"}<path d={s.d} fill={s.color} class="ink" />{:else}<path
        d={s.d}
        stroke={s.color}
        stroke-width={s.width}
        class="marker"
      />{/if}{/each}{#each arrows as a (a.id)}<g class="arrow" stroke={a.color} fill={a.color}
      ><path d={a.shaft} stroke-width={a.width} stroke-linecap="round" fill="none" /><path
        d={a.head}
        stroke-linejoin="round"
        stroke-width={1}
      /></g
    >{/each}</g
>
