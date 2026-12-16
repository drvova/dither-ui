<script module lang="ts">
  import { DitherScrollProgress } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherScrollProgress,
    title: "Scroll progress",
    studio: {
      group: "display",
      frame: { w: 320, h: 60 },
      controls: { attach: { demo: "parent" }, edge: { options: ["top", "bottom"] }, color: { demo: "blue" } },
    },
  })
</script>

<div class="relative mx-auto h-48 max-w-md overflow-y-auto rounded-lg border border-border/60"
  ><DitherScrollProgress attach="parent" color="purple" /><div class="grid gap-2 p-4" aria-hidden="true">
    {#each Array.from({ length: 14 }, (_, i) => i + 1) as i}<div
        class={`h-2 rounded-sm bg-border/50 ${i % 3 === 0 ? "w-2/3" : "w-full"}`}
      ></div>{/each}
  </div></div
>
