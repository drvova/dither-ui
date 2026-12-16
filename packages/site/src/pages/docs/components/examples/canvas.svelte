<script module lang="ts">
  import { DitherCanvas } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherCanvas,
    title: "Canvas",
    studio: {
      group: "structure",
      frame: { w: 320, h: 220 },
      controls: { pattern: {}, cell: { min: 4, max: 64 } },
      slot: "Work surface",
    },
  })
</script>

<script lang="ts">
  let pattern = $state<"dots" | "grid" | "plain">("dots")
</script>

<div class="mx-auto max-w-lg"
  ><div class="flex gap-1 rounded-md border border-border/60 p-0.5" role="group" aria-label="Pattern">
    {#each ["dots", "grid", "plain"] as const as p}<button
        type="button"
        aria-pressed={pattern === p}
        class={`rounded px-2 py-0.5 text-[11px] transition-colors ${pattern === p ? "bg-card text-foreground" : "text-muted-foreground hover:text-foreground"}`}
        onclick={() => (pattern = p)}>{p}</button
      >{/each}
  </div><DitherCanvas {pattern} class="mt-3 h-56 rounded-lg border border-border/60 p-5"
    ><div class="w-40 rounded-md border border-border/60 bg-background/80 p-3"
      ><div class="text-[12px] text-muted-foreground">Artboard</div><div class="mt-1 text-[12px] text-foreground"
        >Floats above the field</div
      ></div
    ></DitherCanvas
  ></div
>
