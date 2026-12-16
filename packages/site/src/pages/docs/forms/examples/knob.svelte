<script module lang="ts">
  import { DitherKnob } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherKnob,
    title: "Knob",
    studio: {
      group: "inputs",
      frame: { w: 240, h: 140 },
      controls: {
        min: { min: -100, max: 100 },
        max: { min: 0, max: 1000 },
        step: { min: 0.1, max: 50, step: 0.1 },
        size: { min: 40, max: 128 },
        disabled: {},
      },
    },
  })
</script>

<script lang="ts">
  let gain = $state(64)
</script>

<DitherKnob modelValue={gain} onUpdateModelValue={(v) => (gain = v)} min={0} max={100} step={1} />
