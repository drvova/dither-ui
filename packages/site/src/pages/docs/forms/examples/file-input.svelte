<script module lang="ts">
  import { DitherFileInput } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherFileInput,
    title: "File input",
    studio: {
      group: "inputs",
      frame: { w: 320, h: 170 },
      controls: { multiple: { demo: false }, accept: {}, buttonLabel: {}, disabled: {} },
    },
  })
</script>

<script lang="ts">
  let picked = $state<File[]>([])
</script>

<DitherFileInput modelValue={picked} onUpdateModelValue={(v) => (picked = v)} multiple accept="image/*" />
