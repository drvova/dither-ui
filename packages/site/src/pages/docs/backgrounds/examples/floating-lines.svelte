<script module lang="ts">
  import { DitherFloatingLines } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherFloatingLines,
    title: "Floating lines",
    studio: {
      group: "display",
      frame: { w: 320, h: 220 },
      controls: {
        colors: { demo: ["#3DA5FF", "#7CE0FF"] },
        count: { min: 1, max: 40, step: 1 },
        amplitude: { min: 0, max: 3, step: 0.1 },
        speed: { min: 0, max: 3, step: 0.1 },
        lineWidth: { min: 0.004, max: 0.1, step: 0.002 },
        glow: { min: 0, max: 3, step: 0.1 },
        opacity: { min: 0, max: 1, step: 0.05 },
        dither: { kind: "number", min: 0, max: 1, step: 0.1 },
        mixBlendMode: { options: ["normal", "screen", "lighten", "plus-lighter"], demo: "normal" },
        frameRate: { min: 0, max: 60, step: 1, demo: 0 },
        paused: {},
      },
    },
  })
</script>

<div class="relative h-64 overflow-hidden rounded-md border border-border/60 bg-black"><DitherFloatingLines /></div>
