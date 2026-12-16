<script module lang="ts">
  import { DitherScope } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherScope,
    title: "Scope",
    studio: {
      group: "display",
      frame: { w: 300, h: 240 },
      controls: {
        signal: { kind: "select", options: ["sine", "square", "triangle", "saw"] },
        cycles: { min: 0.5, max: 8, step: 0.5 },
        speed: { min: 0, max: 4, step: 0.1 },
        gain: { min: 0.1, max: 1, step: 0.05 },
        afterglow: { min: 0, max: 1, step: 0.05 },
        label: {},
        color: {},
      },
    },
  })
</script>

<script lang="ts">
  import { DitherSlider, DitherToggleGroup } from "@dither-kit"

  type Wave = "sine" | "square" | "triangle" | "saw"
  let wave = $state("sine" as Wave)
  let glow = $state(60)
  const waves = (["sine", "square", "triangle", "saw"] as const).map((w) => ({ value: w, label: w }))
</script>

<div class="mx-auto grid max-w-md gap-5">
  <DitherScope signal={wave} afterglow={glow / 100} label="ch1" />
  <div role="group" aria-label="Wave" class="flex justify-center">
    <DitherToggleGroup modelValue={wave} onUpdateModelValue={(v) => (wave = v as Wave)} options={waves} />
  </div>
  <DitherSlider modelValue={glow} onUpdateModelValue={(v) => (glow = v as number)} label="Afterglow" />
</div>
