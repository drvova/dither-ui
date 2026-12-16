<script module lang="ts">
  import { DitherNumberFlow } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherNumberFlow,
    title: "Number flow",
    studio: {
      group: "display",
      frame: { w: 220, h: 100 },
      controls: {
        value: { min: 0, max: 1000000, step: 1, demo: 12480 },
        decimals: { min: 0, max: 4, step: 1 },
        duration: { min: 100, max: 2000, step: 50, demo: 300 },
      },
    },
  })
</script>

<script lang="ts">
  import { onMount } from "svelte"

  let value = $state(12480)
  onMount(() => {
    const timer = window.setInterval(() => (value += Math.round(Math.random() * 900 - 300)), 2400)
    return () => window.clearInterval(timer)
  })

  // a live metric: the digits roll on every change
</script>

<div class="flex min-h-24 items-center justify-center gap-3 text-4xl tracking-tight">
  <span class="text-2xl text-muted-foreground" aria-hidden="true">$</span>
  <DitherNumberFlow {value} />
</div>
