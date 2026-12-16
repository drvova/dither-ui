<script module lang="ts">
  import { DitherPluralText } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherPluralText,
    title: "Plural",
    studio: {
      group: "display",
      frame: { w: 240, h: 80 },
      controls: { count: { min: 0, max: 99 }, locale: {} },
      slot: "results found",
    },
    states: [{ locale: "de-DE" }],
  })
</script>

<div class="grid justify-center gap-1 text-[13px]">
  <DitherPluralText count={1}
    >{#snippet children({ count })}<span><b>{count}</b> result found</span>{/snippet}</DitherPluralText
  >
  <DitherPluralText class="text-muted-foreground" count={7}
    >{#snippet children({ count })}<span><b>{count}</b> results found</span>{/snippet}</DitherPluralText
  >
</div>
