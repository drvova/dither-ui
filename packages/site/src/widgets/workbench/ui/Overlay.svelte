<!--
  The overlay's one SVG layer, in stage px: guides and the layout grid,
  the measuring marks, the annotations (strokes, arrows, notes, comment
  pins: the group the "Copy annotations as SVG" export serialises), what
  is being drawn with the selection's chrome, and the rulers on top (their
  grounds the only part that takes a press). Every stroke keeps its width
  on the screen whatever scales the stage (`vector-effect`). Decorative:
  the readout under the stage says it in words.
-->
<script lang="ts">
  import { onMount } from "svelte"
  import { ANNOTATIONS, measureFace } from "@/widgets/workbench/model/svg"
  import { useBench } from "../context"
  import Drawings from "./Drawings.svelte"
  import Guides from "./Guides.svelte"
  import Ink from "./Ink.svelte"
  import Marks from "./Marks.svelte"
  import NoteShapes from "./NoteShapes.svelte"
  import Pins from "./Pins.svelte"
  import Rulers from "./Rulers.svelte"
  import "./Overlay.css"

  const b = useBench()
  const uid = $props.id()
  const hatch = `wb-hatch-${uid}`
  let svg: SVGSVGElement | undefined = $state()
  onMount(() => {
    if (svg) measureFace(getComputedStyle(svg).fontFamily)
  })
</script>

<svg
  bind:this={svg}
  class="wb-layer layer-scope"
  width={b.size().w}
  height={b.size().h}
  viewBox={`0 0 ${b.size().w} ${b.size().h}`}
  aria-hidden="true"
  ><defs
    ><pattern id={hatch} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"
      ><path d="M0.5 0V5" class="hatch" /></pattern
    ></defs
  ><Guides /><Marks {hatch} /><g class={ANNOTATIONS}><Drawings /><NoteShapes /><Pins /></g><Ink
  />{#if b.toggles.rulers}<Rulers />{/if}</svg
>
