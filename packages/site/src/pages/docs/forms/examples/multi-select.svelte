<script module lang="ts">
  import { DitherMultiSelect } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherMultiSelect,
    title: "Multi select",
    studio: {
      group: "inputs",
      frame: { w: 300, h: 220 },
      controls: { options: { demo: ["svelte", "dither", "canvas", "tokens"] }, placeholder: {}, disabled: {} },
      model: { demo: ["svelte"], prop: "value" },
    },
  })
</script>

<script lang="ts">
  const ALL_TAGS = ["svelte", "dither", "canvas", "tokens", "ssr"]
  let tags = $state(["svelte", "dither"])
</script>

<DitherMultiSelect value={tags} onUpdateModelValue={(next) => (tags = next)} options={ALL_TAGS} />
