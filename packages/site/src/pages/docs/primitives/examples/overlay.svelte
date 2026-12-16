<script module lang="ts">
  import { DitherOverlay } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherOverlay,
    title: "Overlay",
    studio: {
      group: "overlays",
      frame: { w: 260, h: 120 },
      controls: { dim: { demo: "soft" }, interactive: { demo: false } },
    },
  })
</script>

<script lang="ts">
  let dimmed = $state(true)

  // an overlay covers the screen; absolute positioning keeps it to its box
  // decorative by default; interactive catches presses, so a press closes it
</script>

<div
  class="relative isolate grid h-40 place-items-center overflow-hidden rounded-md border border-border/60 bg-card/40"
>
  <button
    class="rounded-md border border-border/60 px-3 py-1.5 text-[11px] text-muted-foreground transition-colors hover:text-foreground"
    type="button"
    onclick={() => (dimmed = true)}>Dim this box</button
  >
  {#if dimmed}<DitherOverlay class="absolute" dim="medium" interactive onclick={() => (dimmed = false)} />{/if}
</div>
