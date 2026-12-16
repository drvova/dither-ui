<script module lang="ts">
  import { DitherColorPicker } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherColorPicker,
    title: "Color picker",
    studio: { group: "inputs", frame: { w: 260, h: 270 }, controls: { disabled: {} } },
  })
</script>

<script lang="ts">
  let tint = $state("#5227FF")
</script>

<DitherColorPicker modelValue={tint} onUpdateModelValue={(v) => (tint = v)} />
