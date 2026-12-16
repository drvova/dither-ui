<!--
  What is being drawn and the selection's chrome, in the overlay's SVG
  layer: the gesture, the selection's outlines and handles, the capture
  region with its size and the eraser's footprint.
-->
<svelte:options namespace="svg" />

<script lang="ts">
  import { boxFrom, type Box } from "@/shared/lib/inspect/geometry"
  import { arrowPaths, centerline, inkOutline } from "@/widgets/workbench/model/ink"
  import { swatch } from "@/widgets/workbench/model/settings"
  import { useBench } from "../context"
  import Label from "./Label.svelte"
  import "./Ink.css"

  const b = useBench()
  const draftArrow = $derived.by(() => {
    const d = b.draft()
    return d?.kind === "arrow" ? { ...arrowPaths(d.from, d.to, 2), color: swatch(b.settings.annotate) } : null
  })
  const draftStroke = $derived.by(() => {
    const d = b.draft()
    if (d?.kind !== "stroke") return null
    const marker = b.settings.pen === "marker"
    return {
      marker,
      d: marker ? centerline(d.points) : inkOutline(d.points, b.settings.inkWidth),
      color: swatch(marker ? b.settings.markerSwatch : b.settings.inkSwatch),
      width: b.settings.markerWidth,
    }
  })
  const draftBox = $derived.by(() => {
    const d = b.draft()
    return d?.kind === "region" || d?.kind === "marquee" ? { kind: d.kind, box: boxFrom(d.from, d.to) } : null
  })
  const outlines = $derived(
    (b.revision(),
    b
      .selection()
      .map((item) => b.boundsOfItem(item))
      .filter((o): o is Box => !!o)),
  )
  /** The transform box with its corner and rotate handles (Select). */
  const handles = $derived.by(() => {
    void b.revision()
    void b.selection()
    if (b.tool() !== "select" || b.draft()?.kind === "marquee") return null
    const box = b.selectionBox()
    if (!box) return null
    return {
      box,
      corners: [
        [box.x, box.y],
        [box.x + box.w, box.y],
        [box.x, box.y + box.h],
        [box.x + box.w, box.y + box.h],
      ],
      rotate: { x: box.x + box.w / 2, y: box.y - 20 },
    }
  })
  const eraser = $derived(b.tool() === "eraser" && b.pointer() ? Math.max(8, b.settings.inkWidth * 2) : 0)
  const sized = $derived(draftBox && draftBox.kind === "region" && draftBox.box.w > 4 ? draftBox.box : null)
  const p = $derived(eraser ? b.pointer() : null)
</script>

<g class="wb-ink ink-scope"
  >{#if draftArrow}<g stroke={draftArrow.color} fill={draftArrow.color}
      ><path d={draftArrow.shaft} stroke-width="2" stroke-linecap="round" fill="none" /><path
        d={draftArrow.head}
        stroke-linejoin="round"
        stroke-width="1"
      /></g
    >{:else if draftStroke}{#if !draftStroke.marker}<path
        d={draftStroke.d}
        fill={draftStroke.color}
        class="ink"
      />{:else}<path
        d={draftStroke.d}
        stroke={draftStroke.color}
        stroke-width={draftStroke.width}
        class="marker"
      />{/if}{:else if draftBox}<rect
      x={draftBox.box.x + 0.5}
      y={draftBox.box.y + 0.5}
      width={draftBox.box.w}
      height={draftBox.box.h}
      class={draftBox.kind}
    />{/if}{#each outlines as o, i (i)}<rect
      x={o.x - 2.5}
      y={o.y - 2.5}
      width={o.w + 5}
      height={o.h + 5}
      class="selected"
    />{/each}{#if handles}<g class="handles"
      ><rect
        x={handles.box.x + 0.5}
        y={handles.box.y + 0.5}
        width={handles.box.w}
        height={handles.box.h}
        class="frame"
      /><line
        x1={handles.rotate.x}
        y1={handles.box.y}
        x2={handles.rotate.x}
        y2={handles.rotate.y + 4}
        class="stem"
      /><circle cx={handles.rotate.x} cy={handles.rotate.y} r="4" class="knob" />{#each handles.corners as c, i (i)}<rect
          x={c[0] - 3.5}
          y={c[1] - 3.5}
          width="7"
          height="7"
          class="knob"
        />{/each}</g
    >{/if}{#if p}<circle cx={p.x} cy={p.y} r={eraser} class="eraser" />{/if}{#if sized}<g class="size"
      ><Label
        x={sized.x + sized.w}
        y={sized.y + sized.h + 6}
        align="end"
        text={`${sized.w}×${sized.h}`}
        tone="hl"
        size={10}
        pad={[1, 5]}
      /></g
    >{/if}</g
>
