<script module lang="ts">
  import { DitherMeasure } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherMeasure,
    title: "Measure",
    studio: { group: "structure", frame: { w: 240, h: 100 }, controls: {}, slot: "Measured content" },
  })
</script>

<script lang="ts">
  let measured = $state("not measured yet")
  const onMeasure = (size: { width: number; height: number }) => (measured = size.width + " × " + size.height)
</script>

<div class="grid justify-items-center gap-3">
  <DitherMeasure class="w-48" onResize={onMeasure}
    ><div class="h-20 w-full rounded-md border border-border/60 bg-card/40"></div></DitherMeasure
  >
  <span class="text-[11px] tabular-nums text-muted-foreground">{measured}</span>
</div>
