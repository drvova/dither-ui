<script module lang="ts">
  import { DitherNumberField } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherNumberField,
    title: "Number field",
    studio: {
      group: "inputs",
      frame: { w: 220, h: 90 },
      model: { demo: 24 },
      controls: { min: {}, max: { demo: 100 }, step: { min: 0.1, step: 0.1 }, disabled: {} },
    },
  })
</script>

<script lang="ts">
  let qty = $state(3)
</script>

<div class="mx-auto flex max-w-sm items-center justify-center gap-4">
  <DitherNumberField modelValue={qty} onUpdateModelValue={(v) => (qty = v)} min={0} max={10} label="Quantity" />
  <span class="text-[13px] tabular-nums">{qty} / 10</span>
</div>
