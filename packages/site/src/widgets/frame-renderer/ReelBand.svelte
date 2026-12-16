<!-- A film's chapter band: the line on the left, the spec list beside it
  (each row's figure first, in the foreground, its words muted). A new
  chapter comes in over the one before through the kit's ordered-dither
  dissolve. The band is a size container: its type scales with the reel's
  frame. -->
<script lang="ts">
  import { DitherReveal } from "@dither-ui/kit"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { ChapterState, ReelChapter } from "@/entities/widget"
  import "./ReelBand.css"

  type BandLayer = "previous" | "current"

  let { state, reduced, class: className }: { state: ChapterState; reduced: boolean; class?: string } = $props()
  /** The chapters on the band: the one before under the one coming in while
   * it dissolves, else the chapter alone. */
  const layers = $derived<BandLayer[]>(
    state.previous && state.progress < 1 && !reduced ? ["previous", "current"] : ["current"],
  )
  const chapterOf = (key: BandLayer): ReelChapter =>
    key === "previous" ? (state.previous ?? state.chapter) : state.chapter
  const progressOf = (key: BandLayer) => (key === "current" && layers.length > 1 ? state.progress : 1)
</script>

<div
  class={cn("reel-band-scope reel-band relative border-t border-border bg-background", className)}
  data-reel-chapter={state.chapter.line}
>
  {#each layers as key (key)}<DitherReveal
      class="absolute inset-0 bg-background"
      progress={progressOf(key)}
      direction="none"
      cell={6}
      ><div class="band-grid h-full">
        <p class="band-line text-foreground">{chapterOf(key).line}</p>
        <ul class="band-spec">
          {#each chapterOf(key).spec as row, r (r)}<li>
              {#if row[0]}<span class="text-foreground">{row[0]}</span>{/if}<span class="text-muted-foreground"
                >{row[1]}</span
              >
            </li>{/each}
        </ul>
      </div></DitherReveal
    >{/each}
</div>
