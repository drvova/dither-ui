<!--
  A label of the overlay's SVG layer: a filled box sized to its text (the
  mono face's width, `model/svg.ts`), the text centred in it. `x`/`y` is
  the point the box hangs from, `align`/`valign` which side of the box it is.
-->
<svelte:options namespace="svg" />

<script lang="ts">
  import { textWidth } from "@/widgets/workbench/model/svg"
  import type { LabelProps } from "./props"

  let { x, y, text, tone, size = 9, pad = [1, 4], align, valign, radius = 3 }: LabelProps = $props()

  const box = $derived.by(() => {
    const [py, px] = pad
    const w = textWidth(String(text), size) + px * 2
    const h = size + 2 + py * 2
    return {
      x: align === "middle" ? x - w / 2 : align === "end" ? x - w : x,
      y: valign === "middle" ? y - h / 2 : valign === "bottom" ? y - h : y,
      w,
      h,
    }
  })
</script>

<g class="label {tone}"
  ><rect x={box.x} y={box.y} width={box.w} height={box.h} rx={radius} /><text
    x={box.x + box.w / 2}
    y={box.y + box.h / 2}
    font-size={String(size)}
    text-anchor="middle"
    dominant-baseline="central">{text}</text
  ></g
>
