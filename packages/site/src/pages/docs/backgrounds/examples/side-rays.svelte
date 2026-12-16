<script module lang="ts">
  import { DitherSideRays } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherSideRays,
    title: "Side rays",
    studio: {
      group: "display",
      frame: { w: 320, h: 220 },
      controls: {
        colors: { demo: ["#3DA5FF", "#7CE0FF"] },
        side: {},
        rayCount: { min: 2, max: 60, step: 1 },
        speed: { min: 0, max: 3, step: 0.1 },
        spread: { min: 0, max: 4, step: 0.1 },
        falloff: { min: 0, max: 2, step: 0.05 },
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

<div class="relative h-64 overflow-hidden rounded-md border border-border/60 bg-black"><DitherSideRays /></div>
