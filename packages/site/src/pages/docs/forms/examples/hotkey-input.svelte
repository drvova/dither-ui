<script module lang="ts">
  import { DitherHotkeyInput } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherHotkeyInput,
    title: "Hotkey input",
    studio: { group: "inputs", frame: { w: 280, h: 90 }, controls: { placeholder: {}, disabled: { demo: false } } },
  })
</script>

<script lang="ts">
  import { DitherField } from "@dither-kit"

  let binding = $state("Ctrl+Shift+K")
</script>

<DitherField label="Command palette" description="Click the field, then press the combo"
  ><DitherHotkeyInput modelValue={binding} onUpdateModelValue={(v) => (binding = v)} /></DitherField
>
