<script module lang="ts">
  import { DitherSelect } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherSelect,
    title: "Select",
    studio: {
      group: "inputs",
      frame: { w: 280, h: 220 },
      model: { demo: "" },
      controls: {
        color: {},
        options: { kind: "list", demo: ["One", "Two", "Three"] },
        placeholder: { demo: "Select…" },
        invalid: {},
        disabled: {},
      },
      field: true,
    },
  })
</script>

<script lang="ts">
  let chart = $state("area")
  const CHARTS = [
    { value: "area", label: "Area" },
    { value: "line", label: "Line" },
    { value: "bar", label: "Bar" },
    { value: "pie", label: "Pie" },
    { value: "radar", label: "Radar" },
  ]
</script>

<div class="mx-auto max-w-sm"
  ><DitherSelect
    modelValue={chart}
    onUpdateModelValue={(v) => (chart = v)}
    options={CHARTS}
    placeholder="Chart type…"
  /><p class="mt-4 text-center font-mono text-[11px] text-muted-foreground">chart: "{chart}"</p></div
>
