<script module lang="ts">
  import { DitherDatePicker } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherDatePicker,
    title: "Date picker",
    studio: {
      group: "inputs",
      frame: { w: 280, h: 300 },
      controls: { placeholder: {}, min: { demo: "" }, max: { demo: "" }, disabled: {} },
    },
    states: [{ min: "2026-10-01", max: "2026-10-31" }],
  })
</script>

<script lang="ts">
  let due = $state("2026-10-07")
</script>

<DitherDatePicker modelValue={due} onUpdateModelValue={(v) => (due = v)} min="2026-01-01" />
