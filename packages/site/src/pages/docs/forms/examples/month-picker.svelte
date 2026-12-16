<script module lang="ts">
  import { DitherMonthPicker } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherMonthPicker,
    title: "Month picker",
    studio: { group: "inputs", frame: { w: 240, h: 180 }, controls: { disabled: {} } },
  })
</script>

<script lang="ts">
  let month = $state("2026-10")
</script>

<DitherMonthPicker modelValue={month} onUpdateModelValue={(v) => (month = v)} />
