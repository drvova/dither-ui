<!-- The layers of a chart root in one `<svg>` of the root's size: what a
  server render prints before any measure (`width`/`height` are then the
  family's default, scaled into the box), and the measured box after. Back
  chrome (the family's own decoration first) behind the print, the front
  chrome over it, the DOM layer after the `<svg>`: what the composed parts
  handed each layer (`layers.svelte.ts`). The parts are made once, outside
  the `<svg>`, which each revision makes afresh: a new one replays the
  entrance. -->
<script lang="ts" module>
  import type { Snippet } from "svelte"
  import type { EasingInput } from "@dither-ui/kit/engine/dither-paint.ts"

  /** What the root's `<svg>` carries for its print's motion and hover. */
  export type ChartMotion = {
    /** An entrance plays (`animate`), timed by the rest. */
    enter: boolean
    duration: number
    delay: number
    easing: EasingInput
    /** Each mount of the print: a new one replays the entrance. */
    revision: number
    /** How much the pointer lifts the fill's alpha (0: not at all). */
    lift: number
    /** Held as if hovered. */
    hovered: boolean
    bloomOnHover: boolean
    /** A `<Tooltip>` is composed: it shows the values, the marks do not. */
    tooltip: boolean
  }

  export type ChartLayersProps = {
    width: number
    height: number
    /** The plot's offset inside the root: its margins. */
    transform: string
    /** The chart and its series, as a reader hears it. */
    label: string
    motion: ChartMotion
    /** The family's print. */
    plot: Snippet
    /** Chrome the family always draws behind its print (the radar's frame):
     * a part made before the composed ones, so it heads the back layer. */
    backDecoration?: Snippet
    children?: Snippet
  }
</script>

<script lang="ts">
  import { onMount } from "svelte"
  import { cssEasing } from "@dither-ui/kit/engine/chart-svg.ts"
  import { watchVisibility } from "@dither-ui/kit/engine/visibility.ts"
  import { provideLayers } from "./layers.svelte"

  let { width, height, transform, label, motion, plot, backDecoration, children }: ChartLayersProps = $props()

  const lift = $props.id()
  const layers = provideLayers()
  // The entrance waits for the chart to come on screen once (the
  // stylesheet holds it at its first frame until `data-in-view`); a
  // replay after that plays at once.
  let root = $state<SVGSVGElement>()
  let inView = $state(false)
  onMount(() => {
    if (typeof IntersectionObserver === "undefined") return void (inView = true)
    const seen = watchVisibility(
      () => root,
      () => {
        inView = true
        seen.dispose()
      },
    )
    seen.mount()
    return seen.dispose
  })
  const style = $derived(
    `--dk-chart-duration: ${Math.max(1, motion.duration)}ms; --dk-chart-delay: ${motion.delay}ms; ` +
      `--dk-chart-ease: ${cssEasing(motion.easing)}; --dk-chart-lift: url(#${lift})`,
  )
</script>

{#key motion.revision}
  <svg
    bind:this={root}
    class="dk-chart absolute inset-0 h-full w-full"
    viewBox={`0 0 ${width} ${height}`}
    role="group"
    aria-label={label}
    data-enter={motion.enter ? "" : undefined}
    data-in-view={inView ? "" : undefined}
    data-lift={motion.lift > 0 ? "" : undefined}
    data-hovered={motion.hovered ? "" : undefined}
    data-bloom-hover={motion.bloomOnHover ? "" : undefined}
    data-tooltip={motion.tooltip ? "" : undefined}
    {style}
  >
    <title>{label}</title>
    <defs>
      <filter id={lift} color-interpolation-filters="sRGB">
        <feComponentTransfer>
          <feFuncA type="linear" slope={1 + motion.lift} />
        </feComponentTransfer>
      </filter>
    </defs>
    <g {transform}>
      {#each layers.back as entry (entry)}{@render entry.node()}{/each}
    </g>
    {@render plot()}
    <g {transform}>
      {#each layers.front as entry (entry)}{@render entry.node()}{/each}
    </g>
  </svg>
{/key}
{#each layers.dom as entry (entry)}{@render entry.node()}{/each}
{@render backDecoration?.()}
{@render children?.()}
