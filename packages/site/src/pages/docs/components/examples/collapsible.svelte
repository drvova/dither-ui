<script module lang="ts">
  import { DitherCollapsible } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherCollapsible,
    title: "Collapsible",
    studio: {
      group: "structure",
      frame: { w: 300, h: 150 },
      controls: { color: {}, title: { demo: "Details" } },
      slot: "Hidden content",
    },
  })
</script>

<script lang="ts">
  let openA = $state(true)
  let openB = $state(false)
</script>

<DitherCollapsible modelValue={openA} onUpdateModelValue={(v) => (openA = v)} title="What is dithering?" color="blue"
  >Ordered dithering trades smooth gradients for a fixed threshold matrix: the same Bayer 4x4 behind every fill in this
  kit.</DitherCollapsible
><DitherCollapsible modelValue={openB} onUpdateModelValue={(v) => (openB = v)} title="Why canvas?" color="purple"
  >One engine paints every fill, so components stay coherent.</DitherCollapsible
>
