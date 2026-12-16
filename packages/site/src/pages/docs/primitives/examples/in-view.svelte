<script module lang="ts">
  import { DitherInView } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherInView,
    title: "In view",
    studio: {
      group: "structure",
      frame: { w: 240, h: 110 },
      controls: { rootMargin: {}, threshold: { min: 0, max: 1, step: 0.05 }, once: {} },
      slot: "Reveals in view",
    },
  })
</script>

<DitherInView class="grid h-40 place-items-center" once={true}
  >{#snippet children(scope)}<div
      class={`grid h-full w-full place-items-center rounded-md border border-border/60 transition-opacity duration-500 ${scope.inView ? "bg-card/40 opacity-100" : "opacity-0"}`}
      ><span class="text-[12px] text-muted-foreground"
        >{#if scope.inView}{"in view ✓"}{:else}{"waiting for the viewport…"}{/if}</span
      ></div
    >{/snippet}</DitherInView
>
