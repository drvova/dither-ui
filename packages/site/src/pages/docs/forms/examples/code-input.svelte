<script module lang="ts">
  import { DitherCodeInput } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherCodeInput,
    title: "Code input",
    studio: {
      group: "inputs",
      frame: { w: 340, h: 170 },
      controls: { rows: { demo: 6, min: 2, max: 16 }, placeholder: {}, disabled: { demo: false } },
    },
  })
</script>

<script lang="ts">
  let snippet = $state("const dither = bayer(4)")
</script>

<DitherCodeInput modelValue={snippet} onUpdateModelValue={(v) => (snippet = v)} rows={4} />
