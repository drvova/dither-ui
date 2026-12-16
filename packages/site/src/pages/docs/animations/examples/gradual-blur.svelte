<script module lang="ts">
  import { DitherGradualBlur } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherGradualBlur,
    title: "Gradual blur",
    studio: {
      group: "display",
      frame: { w: 280, h: 160 },
      controls: {
        position: {},
        height: { min: 16, max: 300, step: 4, demo: 96 },
        strength: { min: 0, max: 20, step: 0.5, demo: 4 },
      },
      slot: "Content fades into a soft edge as it reaches the blur band",
    },
  })
</script>

<DitherGradualBlur position="bottom" height={72} strength={5} class="w-64"
  ><div class="grid gap-1 text-[13px] leading-relaxed text-muted-foreground">
    {#each Array.from({ length: 6 }, (_, i) => i + 1) as n}<p>Row {n}: content scrolls under the blur band.</p>{/each}
  </div></DitherGradualBlur
>
