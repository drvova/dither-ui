<script module lang="ts">
  import { DitherRotatingText } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherRotatingText,
    title: "Rotating text",
    studio: {
      group: "display",
      frame: { w: 320, h: 100 },
      controls: { texts: { demo: ["Svelte", "canvas", "dither"] }, interval: { min: 400, max: 6000, step: 100 } },
    },
  })
</script>

<div class="flex min-h-24 items-center justify-center text-3xl tracking-tight">
  <span>Built for&nbsp;</span>
  <DitherRotatingText class="text-foreground" texts={["Svelte", "canvas", "the studio"]} />
</div>
