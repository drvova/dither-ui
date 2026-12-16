<script module lang="ts">
  import { DitherField } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherField,
    title: "Field",
    studio: {
      group: "structure",
      frame: { w: 300, h: 150 },
      controls: { label: { demo: "Email" }, description: { demo: "We will never share it." }, error: { demo: "" } },
    },
  })
</script>

<script lang="ts">
  import { DitherInput } from "@dither-kit"

  let handle = $state("")
  let website = $state("")
</script>

<div class="mx-auto grid max-w-sm gap-5">
  <DitherField label="Handle" description="Lowercase, no spaces."
    ><DitherInput modelValue={handle} onUpdateModelValue={(v) => (handle = v)} placeholder="ada" /></DitherField
  >
  <DitherField label="Website" error="That URL does not resolve."
    ><DitherInput modelValue={website} onUpdateModelValue={(v) => (website = v)} placeholder="https://" /></DitherField
  >
</div>
