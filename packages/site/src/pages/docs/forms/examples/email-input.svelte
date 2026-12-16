<script module lang="ts">
  import { DitherEmailInput } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherEmailInput,
    title: "Email",
    studio: {
      group: "inputs",
      frame: { w: 280, h: 90 },
      controls: { placeholder: {}, autocomplete: {}, invalid: { demo: false }, disabled: { demo: false } },
      model: { demo: "a@b.co" },
      field: true,
    },
  })
</script>

<script lang="ts">
  let email = $state("")
</script>

<DitherEmailInput modelValue={email} onUpdateModelValue={(v) => (email = v)} />
