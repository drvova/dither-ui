<!--
  Px rulers along the stage's top and left, drawn in the overlay's SVG
  layer: ticks every 10, labels every 50, the span of what is in focus lit
  in the highlight, the pointer's position marked, and a guide pulled out
  of either ruler by dragging (the rulers' grounds take the press).
-->
<svelte:options namespace="svg" />

<script lang="ts" module>
  const RULE = 14
  const marks = (n: number) => Array.from({ length: Math.floor(n / 50) }, (_, i) => (i + 1) * 50)

  /** One path for every tick of both rulers: 3px each 10, 7px each 50. */
  function ticks(w: number, h: number) {
    let d = ""
    for (let x = 10; x < w; x += 10) d += `M${x + 0.5} ${RULE - (x % 50 ? 3 : 7)}V${RULE}`
    for (let y = 10; y < h; y += 10) d += `M${RULE - (y % 50 ? 3 : 7)} ${y + 0.5}H${RULE}`
    return d
  }
</script>

<script lang="ts">
  import { boxFrom } from "@/shared/lib/inspect/geometry"
  import { useBench } from "../context"
  import "./Rulers.css"

  const b = useBench()
  const focus = $derived.by(() => {
    const d = b.draft()
    if (d?.kind === "region" || d?.kind === "marquee") return boxFrom(d.from, d.to)
    return b.reading()?.box ?? b.typeReading()?.box ?? b.a11y()?.box ?? null
  })
  const p = $derived(b.pointer())
</script>

<g class="wb-rulers rulers-scope"
  ><!-- svelte-ignore a11y_no_static_element_interactions --><rect
    class="rule rule-x"
    x={0}
    y={0}
    width={b.size().w}
    height={RULE}
    onpointerdown={(e) => b.pullGuide(e, "y")}><title>Drag down for a horizontal guide</title></rect
  ><!-- svelte-ignore a11y_no_static_element_interactions --><rect
    class="rule rule-y"
    x={0}
    y={0}
    width={RULE}
    height={b.size().h}
    onpointerdown={(e) => b.pullGuide(e, "x")}><title>Drag right for a vertical guide</title></rect
  ><path class="ticks" d={ticks(b.size().w, b.size().h)} /><path
    class="edge"
    d={`M0 ${RULE - 0.5}H${b.size().w}M${RULE - 0.5} 0V${b.size().h}`}
  />{#each marks(b.size().w) as n (n)}<text class="n" x={n + 2} y={2} dominant-baseline="hanging">{n}</text
    >{/each}{#each marks(b.size().h) as n (n)}<text
      class="n"
      transform={`translate(2 ${n + 2}) rotate(-90)`}
      text-anchor="end"
      dominant-baseline="hanging">{n}</text
    >{/each}{#if focus}<rect class="span" x={focus.x} y={0} width={focus.w} height={RULE - 1} /><rect
      class="span"
      x={0}
      y={focus.y}
      width={RULE - 1}
      height={focus.h}
    /><path
      class="span-edge"
      d={`M${focus.x + 0.5} 0V${RULE - 1}M${focus.x + focus.w - 0.5} 0V${RULE - 1}M0 ${focus.y + 0.5}H${RULE - 1}M0 ${focus.y + focus.h - 0.5}H${RULE - 1}`}
    />{/if}{#if p}<path class="at" d={`M${p.x + 0.5} 0V${RULE}M0 ${p.y + 0.5}H${RULE}`} />{/if}<rect
    class="corner"
    x={0}
    y={0}
    width={RULE}
    height={RULE}
  /><path class="edge" d={`M0 ${RULE - 0.5}H${RULE - 0.5}V0`} /><text
    class="n"
    x={RULE / 2}
    y={RULE / 2}
    font-size="7"
    text-anchor="middle"
    dominant-baseline="central">px</text
  ></g
>
