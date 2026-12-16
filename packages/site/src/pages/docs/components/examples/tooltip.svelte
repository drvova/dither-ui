<script module lang="ts">
  import { DitherTooltip } from "@dither-kit"
  import { defineExample } from "@/shared/lib/example"

  export const meta = defineExample({
    component: DitherTooltip,
    title: "Tooltip",
    studio: {
      group: "overlays",
      frame: { w: 220, h: 100 },
      controls: { text: { demo: "Helpful detail" }, delay: { min: 0, max: 1000, demo: 0 } },
      slot: "Hover or focus",
    },
  })
</script>

<script lang="ts">
  import { DitherBadge } from "@dither-kit"
</script>

<DitherTooltip text="Deploys are frozen until Monday"><DitherBadge color="orange">frozen</DitherBadge></DitherTooltip>
