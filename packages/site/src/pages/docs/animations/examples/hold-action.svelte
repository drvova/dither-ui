<script module lang="ts">
  import { DitherHoldAction } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherHoldAction,
    title: "Hold action",
    studio: {
      group: "display",
      frame: { w: 260, h: 110 },
      controls: {
        duration: { min: 400, max: 4000, step: 100 },
        direction: { options: ["vertical", "horizontal"] },
        color: { demo: "blue" },
        disabled: {},
      },
      slot: "Hold to confirm",
    },
  })
</script>

<script lang="ts">
  let count = $state(0)

  // a liquid fill with a dotted crest; release early to drain
</script>

<div class="flex min-h-24 flex-col items-center justify-center gap-3">
  <div class="flex items-center gap-4">
    <DitherHoldAction color="orange" onComplete={() => (count += 1)}
      >Hold to purge cache</DitherHoldAction
    >
    <DitherHoldAction
      direction="horizontal"
      color="red"
      duration={900}
      onComplete={() => (count += 1)}>Hold to delete</DitherHoldAction
    >
  </div>
  <p class="font-mono text-[10px] text-muted-foreground">completed: {count}</p>
</div>
