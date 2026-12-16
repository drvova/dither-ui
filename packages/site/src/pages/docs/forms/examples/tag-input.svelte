<script module lang="ts">
  import { DitherTagInput } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherTagInput,
    title: "Tag input",
    studio: {
      group: "inputs",
      frame: { w: 320, h: 100 },
      controls: { placeholder: {}, max: { min: 1, max: 20 }, disabled: {} },
    },
  })
</script>

<script lang="ts">
  let tags = $state(["svelte", "dither"])
</script>

<DitherTagInput modelValue={tags} onUpdateModelValue={(v) => (tags = v)} max={8} placeholder="Add tag…" />
