<!--
  The Utils: the palette's seeded colours, and the printer's screens every
  surface can print through (`ScreensSection.svelte`).
-->
<script module lang="ts">
  import { cssColor } from "@dither-ui/kit"
  import { Sparkline } from "@dither-ui/kit"
  import DemoCard from "../DemoCard.svelte"
  import { COLORS, wave } from "../demo-data"
  import DocSection from "../DocSection.svelte"
  import PropsTable from "../PropsTable.svelte"
  import { type PropRow } from "../props-table"
  import ScreensSection from "./ScreensSection.svelte"

  const SNIPPETS = {
    palette: `import { cssColor, type DitherColor } from "@dither-kit"
cssColor("blue") // rgb(53,143,243)`,
  }

  export const API: Record<string, PropRow[]> = {
    palette: [
      { prop: "cssColor(c)", type: "(DitherColor | number) → css string", default: "" },
      { prop: "seedFromColor(c)", type: "(DitherColor | number) → Seed", default: "" },
      { prop: "seedFromHue(h)", type: "(number 0…360) → Seed", default: "" },
      { prop: "DitherColor", type: '"green" … "grey": seven seeds', default: "" },
    ],
  }
</script>

<!-- Palette --><DocSection defer id="palette"
  ><p class="mt-2 text-[13px] leading-relaxed text-muted-foreground"
    >Seven seeded colors; every component resolves fill, line and sparkle hues from the same seed, so a dashboard stays
    coherent for free.</p
  ><DemoCard code={SNIPPETS.palette}
    ><div class="grid gap-3">
      {#each COLORS as c}<div class="flex items-center gap-4">
          <span class="w-14 text-[11px] text-muted-foreground">{c}</span>
          <span class="size-5 rounded-[3px]" style:background-color={cssColor(c)}></span>
          <Sparkline data={wave} color={c} class="h-6 flex-1" />
        </div>{/each}
    </div></DemoCard
  ><PropsTable rows={API.palette} /></DocSection
><!-- Print screens --><ScreensSection />
