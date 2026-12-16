<script module lang="ts">
  import { DitherPasswordInput } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherPasswordInput,
    title: "Password",
    studio: {
      group: "inputs",
      frame: { w: 280, h: 90 },
      controls: { placeholder: {}, invalid: {}, disabled: { demo: false } },
      model: { demo: "correct-horse" },
      field: true,
    },
  })
</script>

<script lang="ts">
  import { DitherField } from "@dither-kit"

  let pw = $state("correct-horse-battery")
</script>

<DitherField label="Password"
  ><DitherPasswordInput
    modelValue={pw}
    onUpdateModelValue={(v) => (pw = v)}
    placeholder="At least 12 characters"
  /></DitherField
>
