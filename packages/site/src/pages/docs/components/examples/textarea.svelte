<script module lang="ts">
  import { DitherTextarea } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherTextarea,
    title: "Textarea",
    studio: {
      group: "inputs",
      frame: { w: 300, h: 150 },
      model: { demo: "" },
      controls: {
        placeholder: { demo: "Write a note…" },
        rows: { min: 2, max: 12 },
        resize: { options: ["none", "vertical", "horizontal", "both"] },
        invalid: {},
        disabled: {},
      },
      field: true,
    },
  })
</script>

<script lang="ts">
  import { DitherField } from "@dither-kit"

  let bio = $state("Dithered interfaces, composed with Svelte.")
</script>

<DitherField label="Bio" description="A short introduction."
  ><DitherTextarea
    modelValue={bio}
    onUpdateModelValue={(v) => (bio = v)}
    placeholder="Tell us what you make…"
  /></DitherField
>
