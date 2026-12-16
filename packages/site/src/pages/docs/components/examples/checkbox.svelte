<script module lang="ts">
  import { DitherCheckbox } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherCheckbox,
    title: "Checkbox",
    studio: {
      group: "inputs",
      frame: { w: 180, h: 80 },
      model: { demo: true },
      slot: "Remember me",
      controls: { color: {}, disabled: {} },
    },
  })
</script>

<script lang="ts">
  const opts = $state({ grid: true, snap: false, rulers: true })
</script>

<div class="mx-auto grid max-w-sm gap-3">
  <DitherCheckbox modelValue={opts.grid} onUpdateModelValue={(v) => (opts.grid = v)}>Show grid</DitherCheckbox>
  <DitherCheckbox modelValue={opts.snap} onUpdateModelValue={(v) => (opts.snap = v)}>Snap to pixels</DitherCheckbox>
  <DitherCheckbox modelValue={opts.rulers} onUpdateModelValue={(v) => (opts.rulers = v)}>Show rulers</DitherCheckbox>
</div>
