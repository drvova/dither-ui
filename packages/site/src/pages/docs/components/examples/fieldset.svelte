<script module lang="ts">
  import { DitherFieldset } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherFieldset,
    title: "Fieldset",
    studio: { group: "structure", frame: { w: 340, h: 190 }, controls: { legend: { demo: "Account" } } },
  })
</script>

<script lang="ts">
  import { DitherField, DitherInput } from "@dither-kit"

  let name = $state("Ada Byte")
  let handle = $state("ada")
</script>

<DitherFieldset legend="Profile"
  ><DitherField label="Name" for="profile-name"
    ><DitherInput id="profile-name" modelValue={name} onUpdateModelValue={(v) => (name = v)} /></DitherField
  ><DitherField label="Handle" for="profile-handle"
    ><DitherInput id="profile-handle" modelValue={handle} onUpdateModelValue={(v) => (handle = v)} /></DitherField
  ></DitherFieldset
>
