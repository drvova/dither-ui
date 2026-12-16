<script module lang="ts">
  import { DitherPreviewCard } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherPreviewCard,
    title: "Preview card",
    studio: {
      group: "overlays",
      frame: { w: 300, h: 180 },
      controls: { delay: { min: 0, max: 1000, demo: 0 } },
      slot: "Preview details",
    },
  })
</script>

<script lang="ts">
  import { DitherAvatar } from "@dither-kit"
</script>

<div class="flex justify-center">
  <DitherPreviewCard
    >{#snippet trigger()}<button type="button" class="text-[13px] underline decoration-border underline-offset-4"
        >@ada</button
      >{/snippet}<div class="flex items-center gap-3">
      <DitherAvatar name="Ada Lovelace" size={40} />
      <div
        ><p class="text-[13px] text-foreground">Ada Lovelace</p><p class="text-[11px] text-muted-foreground"
          >Wrote the first program.</p
        ></div
      >
    </div></DitherPreviewCard
  >
</div>
