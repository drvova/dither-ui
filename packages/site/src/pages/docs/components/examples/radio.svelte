<script module lang="ts">
  import { DitherRadioGroup } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherRadioGroup,
    title: "Radio group",
    studio: {
      group: "inputs",
      frame: { w: 260, h: 160 },
      controls: { color: {}, label: { demo: "Choose one" }, options: { kind: "list", demo: ["One", "Two", "Three"] } },
      model: { demo: "one" },
    },
  })
</script>

<script lang="ts">
  let bloomLevel = $state("low")
  const BLOOMS = [
    { value: "off", label: "Off" },
    { value: "low", label: "Low" },
    { value: "high", label: "High" },
    { value: "aura", label: "Aura" },
  ]
</script>

<div class="mx-auto max-w-sm"
  ><DitherRadioGroup
    modelValue={bloomLevel}
    onUpdateModelValue={(v) => (bloomLevel = v)}
    options={BLOOMS}
    label="Bloom level"
  /><p class="mt-4 text-center font-mono text-[11px] text-muted-foreground">bloom: "{bloomLevel}"</p></div
>
