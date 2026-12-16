<script module lang="ts">
  import { DitherIconPicker } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherIconPicker,
    title: "Icon picker",
    studio: {
      group: "inputs",
      frame: { w: 300, h: 200 },
      controls: { size: { min: 8, max: 32 }, placeholder: {}, disabled: {} },
    },
  })
</script>

<script lang="ts">
  let glyph = $state("Check")
</script>

<DitherIconPicker modelValue={glyph} onUpdateModelValue={(v) => (glyph = v)} />
