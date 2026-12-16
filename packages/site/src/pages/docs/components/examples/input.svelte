<script module lang="ts">
  import { DitherInput } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherInput,
    title: "Input",
    studio: {
      group: "inputs",
      frame: { w: 280, h: 90 },
      controls: { placeholder: { demo: "Type here…" }, invalid: {}, disabled: {} },
      field: true,
    },
  })
</script>

<script lang="ts">
  let name = $state("")
  let email = $state("not-an-email")
</script>

<div class="mx-auto grid max-w-md gap-3 sm:grid-cols-2">
  <DitherInput modelValue={name} onUpdateModelValue={(v) => (name = v)} placeholder="Ada Byte" />
  <DitherInput
    modelValue={email}
    onUpdateModelValue={(v) => (email = v)}
    type="email"
    invalid
    placeholder="you@dither-ui.com"
  />
</div>
