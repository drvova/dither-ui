<script module lang="ts">
  import { DitherForm } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherForm,
    title: "Form",
    studio: { group: "structure", frame: { w: 340, h: 220 }, controls: {} },
  })
</script>

<script lang="ts">
  import { DitherButton, DitherField, DitherInput } from "@dither-kit"

  let email = $state("")
  let submitted = $state(0)
</script>

<DitherForm onsubmit={() => (submitted = submitted + 1)}
  ><div class="grid gap-4">
    <DitherField label="Email" for="form-email"
      ><DitherInput
        id="form-email"
        modelValue={email}
        onUpdateModelValue={(v) => (email = v)}
        type="email"
        placeholder="you@dither-ui.com"
      /></DitherField
    >
    <DitherButton type="submit" color="blue" class="w-full">Subscribe</DitherButton>
    <p class="text-[11px] text-muted-foreground">submitted {submitted} times</p>
  </div></DitherForm
>
