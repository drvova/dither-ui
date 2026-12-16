<script module lang="ts">
  import { DitherAccordion } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherAccordion,
    title: "Accordion",
    studio: {
      group: "inputs",
      frame: { w: 340, h: 240 },
      controls: { color: {}, items: { kind: "list", demo: ["First", "Second", "Third"] }, type: {} },
      model: { demo: "first" },
    },
  })
</script>

<script lang="ts">
  let faq = $state<string | string[]>("what")
  const items = [
    { value: "what", title: "What is dithering?" },
    { value: "why", title: "Why canvas?" },
    { value: "copy", title: "Can I copy the kit out?" },
  ]
</script>

{#snippet what()}Ordered dithering trades smooth gradients for a fixed threshold matrix: the same Bayer 4x4 behind every
  fill in this kit.{/snippet}
{#snippet why()}One engine paints every fill, so components stay coherent.{/snippet}
{#snippet copy()}Yes, the kit folder has zero app imports; copy it and alias it.{/snippet}

<div class="mx-auto max-w-sm"
  ><DitherAccordion
    modelValue={faq}
    onUpdateModelValue={(v) => (faq = v)}
    {items}
    type="single"
    color="blue"
    slots={{ what, why, copy }}
  /></div
>
