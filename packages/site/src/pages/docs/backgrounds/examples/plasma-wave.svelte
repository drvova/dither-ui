<script module lang="ts">
  import { DitherPlasmaWave } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherPlasmaWave,
    title: "Plasma wave",
    studio: {
      group: "display",
      frame: { w: 320, h: 220 },
      controls: {
        colors: { demo: ["#5227FF", "#7CFF67", "#FFD23D"] },
        scale: { min: 0.3, max: 4, step: 0.1 },
        speed: { min: 0, max: 3, step: 0.1 },
        angle: { min: 0, max: 6.28, step: 0.05 },
        opacity: { min: 0, max: 1, step: 0.05 },
        dither: { kind: "number", min: 0, max: 1, step: 0.1 },
        mixBlendMode: { options: ["normal", "screen", "lighten", "plus-lighter"], demo: "normal" },
        frameRate: { min: 0, max: 60, step: 1, demo: 0 },
        paused: {},
      },
    },
  })
</script>

<div class="relative h-64 overflow-hidden rounded-md border border-border/60"><DitherPlasmaWave /></div>
