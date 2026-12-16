<script module lang="ts">
  import { DitherInlineEdit } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherInlineEdit,
    title: "Inline edit",
    studio: { group: "inputs", frame: { w: 280, h: 90 }, controls: { placeholder: {}, disabled: {} } },
  })
</script>

<script lang="ts">
  import { DitherField } from "@dither-kit"

  let name = $state("bogdan")
  function persist(next: string) {
    localStorage.setItem("display-name", next)
  }
</script>

<DitherField label="Display name" description="Click the value to edit it"
  ><DitherInlineEdit modelValue={name} onUpdateModelValue={(v) => (name = v)} onSave={persist} /></DitherField
>
