<script module lang="ts">
  import { DitherIcon, SCREEN_KINDS, type ScreenKind } from "@dither-ui/kit"
  import DemoCard from "../DemoCard.svelte"
  import { exampleCode } from "../example-code"
  import PropsTable from "../PropsTable.svelte"
  import { kitTable, type PropRow } from "../props-table"
  import posterProps from "virtual:dither-props/DitherPoster"
  import DocSection from "../DocSection.svelte"
  import PosterExample from "./examples/poster.svelte"
  import posterCode from "./examples/poster.svelte?raw"

  const CHIP = "rounded border px-2 py-1 text-[11px]"

  const PICKED = "border-accent bg-accent text-accent-foreground"

  const UNPICKED = "border-border/60 text-muted-foreground hover:bg-accent/40"

  export const API: PropRow[] = kitTable(posterProps)
</script>

<script lang="ts">
  /* The poster on its own stage: roll a seed for a new composition, pick the
     screen its tones print through. */
  let seed = $state(7)
  let screen = $state<ScreenKind>("bayer")
  const roll = () => (seed = Math.floor(Math.random() * 100_000))
  // the picks as the example's props: Bayer is its default screen, left out
  const picks = () => ({ seed: seed, screen: screen === "bayer" ? undefined : screen })
</script>

<DocSection id="poster"
  ><p class="mt-2 text-[13px] leading-relaxed text-muted-foreground"
    >The palette printed as tone. Columns of tiles each run one ink along a ramp through the screen into a second ink or
    the paper, so neighbouring fields dissolve into each other cell by cell, and the kit's diamond sits over them as
    their negative, its screen sliding with the clock. A seed lays out the tiles, their inks and ramps and the mark.</p
  ><DemoCard code={exampleCode(posterCode, picks())} fit="inset"
    ><div class="flex w-full flex-col items-center gap-3">
      <PosterExample {...picks()} />
      <div class="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          class="flex items-center gap-1.5 rounded border border-border/60 px-2 py-1 text-[11px] text-muted-foreground hover:bg-accent/40"
          onclick={roll}
        >
          <DitherIcon name="Dice" size={12} strokeWidth={1.5} />Roll a seed
        </button>
        {#each SCREEN_KINDS as kind}<button
            type="button"
            class={`${CHIP} ${screen === kind ? PICKED : UNPICKED}`}
            aria-pressed={screen === kind}
            onclick={() => (screen = kind)}>{kind}</button
          >{/each}
      </div>
    </div></DemoCard
  ><PropsTable rows={API} /></DocSection
>
