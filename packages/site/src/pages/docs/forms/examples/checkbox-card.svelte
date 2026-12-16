<script module lang="ts">
  import { DitherCheckboxCard } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherCheckboxCard,
    title: "Checkbox card",
    studio: {
      group: "inputs",
      frame: { w: 300, h: 120 },
      controls: { label: {}, description: { demo: "Anonymous usage stats" }, disabled: {} },
    },
  })
</script>

<script lang="ts">
  let telemetry = $state(true)
</script>

<DitherCheckboxCard
  modelValue={telemetry}
  onUpdateModelValue={(v) => (telemetry = v)}
  label="Telemetry"
  description="Anonymous usage stats help pick the next components"
/>
