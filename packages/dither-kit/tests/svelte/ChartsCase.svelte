<!-- A chart composed from a plain description, for the specs that hold the
  chart family to its Solid twins' recorded output: a root (the props it is given)
  and its parts, each a part's name, its props and its own parts. -->
<script lang="ts" module>
  import type { Component } from "svelte"
  import ActiveDot from "../../src/svelte/charts/ActiveDot.svelte"
  import Area from "../../src/svelte/charts/Area.svelte"
  import AreaChart from "../../src/svelte/charts/AreaChart.svelte"
  import Bar from "../../src/svelte/charts/Bar.svelte"
  import BarChart from "../../src/svelte/charts/BarChart.svelte"
  import Dot from "../../src/svelte/charts/Dot.svelte"
  import Grid from "../../src/svelte/charts/Grid.svelte"
  import Legend from "../../src/svelte/charts/Legend.svelte"
  import Line from "../../src/svelte/charts/Line.svelte"
  import LineChart from "../../src/svelte/charts/LineChart.svelte"
  import Pie from "../../src/svelte/charts/Pie.svelte"
  import PieChart from "../../src/svelte/charts/PieChart.svelte"
  import Radar from "../../src/svelte/charts/Radar.svelte"
  import RadarChart from "../../src/svelte/charts/RadarChart.svelte"
  import RadarFrame from "../../src/svelte/charts/RadarFrame.svelte"
  import Sparkline from "../../src/svelte/charts/Sparkline.svelte"
  import Tooltip from "../../src/svelte/charts/Tooltip.svelte"
  import XAxis from "../../src/svelte/charts/XAxis.svelte"
  import YAxis from "../../src/svelte/charts/YAxis.svelte"

  type Any = Component<Record<string, unknown>>
  const as = (c: unknown) => c as Any

  const ROOTS = {
    AreaChart: as(AreaChart),
    LineChart: as(LineChart),
    BarChart: as(BarChart),
    PieChart: as(PieChart),
    RadarChart: as(RadarChart),
    Sparkline: as(Sparkline),
  }
  const PARTS = {
    ActiveDot: as(ActiveDot),
    Area: as(Area),
    Bar: as(Bar),
    Dot: as(Dot),
    Grid: as(Grid),
    Legend: as(Legend),
    Line: as(Line),
    Pie: as(Pie),
    Radar: as(Radar),
    RadarFrame: as(RadarFrame),
    Tooltip: as(Tooltip),
    XAxis: as(XAxis),
    YAxis: as(YAxis),
  }

  /** As the spec writes it (`charts.spec.ts`, which names the same parts). */
  type Part = { is: keyof typeof PARTS; props?: Record<string, unknown>; parts?: Part[] }
  type CaseProps = { root: keyof typeof ROOTS; given: Record<string, unknown>; parts: Part[] }
</script>

<script lang="ts">
  let { root, given, parts }: CaseProps = $props()
  const Root = $derived(ROOTS[root])
</script>

{#snippet compose(list: Part[])}
  {#each list as part, i (i)}
    {@const C = PARTS[part.is]}
    {#if part.parts}
      <C {...part.props}>{@render compose(part.parts)}</C>
    {:else}
      <C {...part.props} />
    {/if}
  {/each}
{/snippet}

{#if parts.length}
  <Root {...given}>{@render compose(parts)}</Root>
{:else}
  <Root {...given} />
{/if}
