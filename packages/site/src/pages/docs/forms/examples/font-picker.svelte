<script module lang="ts">
  import { DitherFontPicker } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherFontPicker,
    title: "Font picker",
    studio: {
      group: "inputs",
      frame: { w: 300, h: 300 },
      controls: { disabled: {} },
      model: { demo: "system-ui, -apple-system, 'Segoe UI', sans-serif" },
    },
  })
</script>

<script lang="ts">
  let font = $state("'JetBrains Mono', 'Cascadia Code', 'Consolas', monospace")
</script>

<DitherFontPicker modelValue={font} onUpdateModelValue={(v) => (font = v)} />
