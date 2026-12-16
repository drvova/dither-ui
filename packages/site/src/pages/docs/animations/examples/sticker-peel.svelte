<script module lang="ts">
  import { DitherStickerPeel } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherStickerPeel,
    title: "Sticker peel",
    studio: { group: "display", frame: { w: 200, h: 120 }, controls: {}, slot: "Peel me" },
  })
</script>

<DitherStickerPeel
  ><div
    class="grid h-24 w-40 place-items-center rounded-lg border border-border/60 bg-card text-sm text-muted-foreground"
  >
    Peel me
  </div></DitherStickerPeel
>
