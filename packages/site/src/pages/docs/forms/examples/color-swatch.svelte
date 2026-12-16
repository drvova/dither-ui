<script module lang="ts">
  import { DitherColorSwatch } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherColorSwatch,
    title: "Color swatch",
    studio: {
      group: "inputs",
      frame: { w: 220, h: 90 },
      controls: { color: {}, label: { demo: "Iris" }, selected: {}, size: { min: 12, max: 64 }, disabled: {} },
    },
    states: [{ color: "#3DA5FF" }],
  })
</script>

<script lang="ts">
  const palette = [
    { color: "#5227FF", label: "Iris" },
    { color: "#7CFF67", label: "Mint" },
    { color: "#FFB454", label: "Amber" },
    { color: "#FF5C7A", label: "Rose" },
    { color: "#4CC2FF", label: "Sky" },
  ]
  let active = $state("#5227FF")
</script>

<div class="flex justify-center gap-2">
  {#each palette as c}<DitherColorSwatch
      color={c.color}
      label={c.label}
      selected={c.color === active}
      onSelect={() => (active = c.color)}
    />{/each}
</div>
