<script module lang="ts">
  import { DitherPhoneInput } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherPhoneInput,
    title: "Phone",
    studio: {
      group: "inputs",
      frame: { w: 280, h: 90 },
      controls: { placeholder: {}, autocomplete: {}, disabled: { demo: false } },
      field: true,
    },
  })
</script>

<script lang="ts">
  let phone = $state("(415) 555-2671")
</script>

<DitherPhoneInput modelValue={phone} onUpdateModelValue={(v) => (phone = v)} />
