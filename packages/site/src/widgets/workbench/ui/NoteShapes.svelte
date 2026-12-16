<!--
  Text notes drawn in the overlay's SVG layer: a filled box, its lines
  wrapped as the field wraps them. Each carries `data-note` (what the
  selection measures); the one being written is the field's (`Notes`).
-->
<svelte:options namespace="svg" />

<script lang="ts">
  import { NOTE_LEADING, NOTE_PAD, textWidth, wrapLines } from "@/widgets/workbench/model/svg"
  import { useBench } from "../context"
  import "./Notes.css"

  const b = useBench()
  const notes = $derived(
    b
      .ws()
      .notes.filter((n) => n.id !== b.editing())
      .map((n) => {
        const lines = wrapLines(n.text, n.size)
        const lead = n.size * NOTE_LEADING
        return {
          ...n,
          lines,
          lead,
          w: Math.max(...lines.map((l) => textWidth(l, n.size))) + NOTE_PAD * 2,
          h: lines.length * lead + 4,
        }
      }),
  )
</script>

{#each notes as n (n.id)}<g class="note notes-scope" data-note={n.id} style:color={n.color}
    ><rect x={n.at.x + 0.5} y={n.at.y + 0.5} width={n.w - 1} height={n.h - 1} rx={4} /><text
      font-size={String(n.size)}
      >{#each n.lines as l, i (i)}<tspan
          x={n.at.x + NOTE_PAD}
          y={n.at.y + 2 + (i + 0.5) * n.lead}
          dominant-baseline="central">{l}</tspan
        >{/each}</text
    ></g
  >{/each}
