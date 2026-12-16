<script module lang="ts">
  import { DitherBlockquote } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherBlockquote,
    title: "Blockquote",
    studio: { group: "display", frame: { w: 320, h: 120 }, slot: "The threshold is the style.", controls: {} },
  })
</script>

<DitherBlockquote class="mx-auto max-w-md"
  >Dithering trades smooth gradients for a fixed threshold, and the threshold is the style. <span
    class="mt-2 block text-[11px] text-muted-foreground">From palette.ts</span
  ></DitherBlockquote
>
