<script module lang="ts">
  import { DitherCubes } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherCubes,
    title: "Cubes",
    studio: {
      group: "display",
      frame: { w: 320, h: 220 },
      controls: {
        colors: { demo: ["#5227FF", "#7CFF67", "#CFFFDF"] },
        scale: { min: 1, max: 16, step: 1 },
        speed: { min: 0, max: 3, step: 0.1 },
        opacity: { min: 0, max: 1, step: 0.05 },
        dither: { kind: "number", min: 0, max: 1, step: 0.05 },
        mixBlendMode: { options: ["normal", "screen", "lighten", "plus-lighter"], demo: "normal" },
        frameRate: { min: 0, max: 60, step: 1, demo: 0 },
        paused: {},
      },
    },
  })
</script>

<div class="h-64 w-full overflow-hidden rounded-lg border border-border/60"><DitherCubes /></div>
