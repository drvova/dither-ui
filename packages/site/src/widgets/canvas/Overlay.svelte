<!-- The canvas's one SVG layer, in screen px over the frames: the selection's
  outlines, the resize handles as drawn, the snap guides and the marquee.
  Lines keep their width on the screen at any zoom (the layer is never
  scaled; `vector-effect` holds it where something scales it). It takes no
  press: each frame's handles are pressed through its own keys
  (`Artboard.svelte`, their reach in `Artboard.css`). -->
<script lang="ts">
  import { editor } from "@/entities/editor/model/store.svelte"
  import { handoff } from "@/features/agent/handoff.svelte"
  import { AT, HANDLES, type Marquee } from "./handles"

  /** The drawn handle, a side on the screen. */
  const KNOB = 8

  let { marquee }: { marquee: Marquee | null } = $props()

  /** The selected frames on the screen, with whether they take a resize. */
  const selected = $derived.by(() => {
    const v = editor.viewport
    return editor.artboards
      .filter((a) => !a.hidden && editor.selectedIds.includes(a.id))
      .map((a) => ({
        id: a.id,
        x: a.x * v.zoom + v.x,
        y: a.y * v.zoom + v.y,
        w: a.w * v.zoom,
        h: a.h * v.zoom,
        r: 8 * v.zoom,
        handles: !a.locked && !handoff.picking,
      }))
  })
  const knobs = $derived(
    selected
      .filter((s) => s.handles)
      .flatMap((s) => HANDLES.map(({ dir }) => [s.x + AT[dir][0] * s.w, s.y + AT[dir][1] * s.h])),
  )
</script>

<svg class="canvas-overlay" width={editor.stage.w} height={editor.stage.h} aria-hidden="true"
  >{#each selected as s (s.id)}<rect
      class="sel"
      x={s.x - 1}
      y={s.y - 1}
      width={s.w + 2}
      height={s.h + 2}
      rx={s.r + 1}
    />{/each}{#if knobs.length}<path
      class="knob"
      d={knobs
        .map(
          ([x, y]) => `M${Math.round(x - KNOB / 2) + 0.5} ${Math.round(y - KNOB / 2) + 0.5}h${KNOB}v${KNOB}h-${KNOB}z`,
        )
        .join("")}
    />{/if}{#if editor.guides.v != null}<line
      class="guide"
      x1={(editor.guides.v ?? 0) * editor.viewport.zoom + editor.viewport.x + 0.5}
      x2={(editor.guides.v ?? 0) * editor.viewport.zoom + editor.viewport.x + 0.5}
      y1={0}
      y2={editor.stage.h}
    />{/if}{#if editor.guides.h != null}<line
      class="guide"
      x1={0}
      x2={editor.stage.w}
      y1={(editor.guides.h ?? 0) * editor.viewport.zoom + editor.viewport.y + 0.5}
      y2={(editor.guides.h ?? 0) * editor.viewport.zoom + editor.viewport.y + 0.5}
    />{/if}{#if marquee}<rect
      class="marquee"
      x={Math.min(marquee.x1, marquee.x2) + 0.5}
      y={Math.min(marquee.y1, marquee.y2) + 0.5}
      width={Math.max(0, Math.abs(marquee.x2 - marquee.x1) - 1)}
      height={Math.max(0, Math.abs(marquee.y2 - marquee.y1) - 1)}
    />{/if}</svg
>
