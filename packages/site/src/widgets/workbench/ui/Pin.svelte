<!-- A comment's pin in the overlay's SVG layer: a balloon standing on its
  point (its tail, the bottom-left corner), the thread's number in it. -->
<svelte:options namespace="svg" />

<script lang="ts" module>
  import type { Point } from "@/shared/lib/inspect/geometry"
  import { textWidth } from "@/widgets/workbench/model/svg"

  const PIN = 20

  /** A pin's balloon standing on `at`. */
  function balloon(at: Point, label: string) {
    const w = Math.max(PIN, textWidth(label, 10) + 10)
    const [x0, y0, x1, y1] = [at.x - 2, at.y - PIN, at.x - 2 + w, at.y]
    const r = PIN / 2
    return {
      d: `M${x0 + r} ${y0}H${x1 - r}A${r} ${r} 0 0 1 ${x1} ${y0 + r}A${r} ${r} 0 0 1 ${x1 - r} ${y1}H${x0 + 2}A2 2 0 0 1 ${x0} ${y1 - 2}V${y0 + r}A${r} ${r} 0 0 1 ${x0 + r} ${y0}Z`,
      x: x0 + w / 2,
      y: y0 + r,
    }
  }
</script>

<script lang="ts">
  import type { PinProps } from "./props"

  let { at, label, class: tone }: PinProps = $props()
  const shape = $derived(balloon(at, label))
</script>

<g class={tone}
  ><path d={shape.d} /><text x={shape.x} y={shape.y} text-anchor="middle" dominant-baseline="central">{label}</text
  ></g
>
