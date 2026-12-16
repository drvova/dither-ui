<script module lang="ts">
  import { DitherCombobox } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherCombobox,
    title: "Combobox",
    studio: {
      group: "inputs",
      frame: { w: 280, h: 220 },
      model: { demo: "" },
      controls: {
        color: {},
        options: { kind: "list", demo: ["Kyoto", "Seoul", "Taipei"] },
        placeholder: { demo: "Search…" },
        disabled: {},
      },
    },
  })
</script>

<script lang="ts">
  import { type PixelColor } from "@dither-kit"

  let swatch = $state("blue")
  const COLORS = ["green", "blue", "purple", "pink", "orange", "red", "grey"].map((c) => ({ value: c, label: c }))
</script>

<div class="mx-auto max-w-sm"
  ><DitherCombobox
    modelValue={swatch}
    onUpdateModelValue={(v) => (swatch = v)}
    options={COLORS}
    color={swatch as PixelColor}
  /><p class="mt-4 text-center font-mono text-[11px] text-muted-foreground">swatch: "{swatch}"</p></div
>
