<script module lang="ts">
  import { DitherFuzzyText } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherFuzzyText,
    title: "Fuzzy text",
    studio: {
      group: "display",
      frame: { w: 240, h: 100 },
      controls: { text: {}, intensity: { min: 0, max: 20, step: 0.5 } },
    },
  })
</script>

<DitherFuzzyText text="FUZZY" />
