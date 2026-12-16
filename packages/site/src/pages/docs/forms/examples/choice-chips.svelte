<script module lang="ts">
  import { DitherChoiceChips } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherChoiceChips,
    title: "Choice chips",
    studio: {
      group: "inputs",
      frame: { w: 300, h: 90 },
      controls: { label: { demo: "" }, options: {}, multiple: {}, disabled: {} },
    },
  })
</script>

<script lang="ts">
  let size = $state("M")
  let labels = $state(["bug"])
</script>

<DitherChoiceChips
  modelValue={size}
  onUpdateModelValue={(v) => (size = v as string)}
  label="Size"
  options={["S", "M", "L", "XL"]}
/><DitherChoiceChips
  modelValue={labels}
  onUpdateModelValue={(v) => (labels = v as string[])}
  multiple
  options={["bug", "feat", "docs"]}
/>
