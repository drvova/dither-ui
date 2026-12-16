<!-- A chart frame as the Studio draws it: its family's chart around its
  series, the grid and the axes before them, the legend and the tooltip
  after. -->
<script lang="ts">
  import { activeSeries, type ChartModel, configOf, dataOf } from "@/entities/chart"
  import { editor } from "@/entities/editor/model/store.svelte"
  import {
    ActiveDot,
    Area,
    AreaChart,
    Bar,
    BarChart,
    Dot,
    Grid,
    Legend,
    Line,
    LineChart,
    Pie,
    PieChart,
    Radar,
    RadarChart,
    Tooltip,
    XAxis,
    YAxis,
  } from "@dither-ui/kit"

  type Series = ReturnType<typeof activeSeries>[number]

  let { chart }: { chart: ChartModel } = $props()
  const cfg = $derived(configOf(chart))
  const data = $derived(dataOf(chart))
  const series = $derived(activeSeries(chart))
  const rt = $derived(editor.replayToken)
</script>

{#snippet frame()}{#if chart.grid.on}<Grid
      horizontal={chart.grid.horizontal}
      vertical={chart.grid.vertical}
      strokeDasharray={chart.grid.dash}
      tickCount={chart.grid.tickCount}
    />{/if}{#if chart.xAxis.on}<XAxis
      dataKey="month"
      tickMargin={chart.xAxis.tickMargin}
      maxTicks={chart.xAxis.maxTicks}
    />{/if}{#if chart.yAxis.on}<YAxis tickCount={chart.yAxis.tickCount} tickMargin={chart.yAxis.tickMargin} />{/if}{/snippet}
{#snippet dots(s: Series)}{#if s.dots.on}<Dot variant={s.dots.variant} r={s.dots.r} />{/if}{#if s.activeDot.on}<ActiveDot
      variant={s.activeDot.variant}
      r={s.activeDot.r}
    />{/if}{/snippet}
{#snippet foot(labelKey?: string)}{#if chart.legend.on}<Legend
      align={chart.legend.align}
      isClickable={chart.legend.clickable}
    />{/if}{#if chart.tooltip.on}<Tooltip {labelKey} variant={chart.tooltip.variant} />{/if}{/snippet}

{#if chart.type === "area"}<AreaChart
    {data}
    config={cfg}
    margins={chart.margins}
    bloom={chart.bloom}
    seed={chart.seed}
    effect={chart.effect}
    stackType={chart.stackType}
    animate={chart.animate}
    interactive={chart.interactive}
    animationDuration={chart.animationDuration}
    animationDelay={chart.animationDelay}
    easing={chart.easing}
    sparkles={chart.sparkles}
    hoverLift={chart.hoverLift}
    cell={chart.cell}
    sparkleDensity={chart.sparkleDensity}
    sparkleSpeed={chart.sparkleSpeed}
    hoverStrength={chart.hoverStrength}
    dimOpacity={chart.dimOpacity}
    crosshair={chart.crosshair}
    replayToken={rt}
    >{@render frame()}{#each series as s (s.key)}<Area
        dataKey={s.key}
        variant={s.variant}
        isClickable={s.isClickable}
        opacity={s.opacity}>{@render dots(s)}</Area
      >{/each}{@render foot("month")}</AreaChart
  >{:else if chart.type === "line"}<LineChart
    {data}
    config={cfg}
    margins={chart.margins}
    bloom={chart.bloom}
    seed={chart.seed}
    effect={chart.effect}
    animate={chart.animate}
    interactive={chart.interactive}
    animationDuration={chart.animationDuration}
    animationDelay={chart.animationDelay}
    easing={chart.easing}
    sparkles={chart.sparkles}
    hoverLift={chart.hoverLift}
    cell={chart.cell}
    sparkleDensity={chart.sparkleDensity}
    sparkleSpeed={chart.sparkleSpeed}
    glowSize={chart.glowSize}
    hoverStrength={chart.hoverStrength}
    dimOpacity={chart.dimOpacity}
    crosshair={chart.crosshair}
    replayToken={rt}
    >{@render frame()}{#each series as s (s.key)}<Line dataKey={s.key} isClickable={s.isClickable} opacity={s.opacity}
        >{@render dots(s)}</Line
      >{/each}{@render foot("month")}</LineChart
  >{:else if chart.type === "bar"}<BarChart
    {data}
    config={cfg}
    margins={chart.margins}
    bloom={chart.bloom}
    seed={chart.seed}
    stackType={chart.stackType}
    animate={chart.animate}
    interactive={chart.interactive}
    animationDuration={chart.animationDuration}
    animationDelay={chart.animationDelay}
    easing={chart.easing}
    hoverLift={chart.hoverLift}
    stagger={chart.stagger}
    cell={chart.cell}
    barGap={chart.barGap}
    barEdge={chart.barEdge}
    hoverStrength={chart.hoverStrength}
    dimOpacity={chart.dimOpacity}
    crosshair={chart.crosshair}
    replayToken={rt}
    >{@render frame()}{#each series as s (s.key)}<Bar
        dataKey={s.key}
        variant={s.variant}
        isClickable={s.isClickable}
        opacity={s.opacity}>{@render dots(s)}</Bar
      >{/each}{@render foot("month")}</BarChart
  >{:else if chart.type === "pie"}<PieChart
    {data}
    config={cfg}
    dataKey="value"
    nameKey="name"
    innerRadius={chart.innerRadius}
    bloom={chart.bloom}
    seed={chart.seed}
    animate={chart.animate}
    animationDuration={chart.animationDuration}
    animationDelay={chart.animationDelay}
    easing={chart.easing}
    hoverLift={chart.hoverLift}
    cell={chart.cell}
    popOut={chart.popOut}
    rimWidth={chart.rimWidth}
    hoverStrength={chart.hoverStrength}
    dimOpacity={chart.dimOpacity}
    startAngle={chart.startAngle}
    replayToken={rt}><Pie variant={chart.series[0]?.variant ?? "gradient"} />{@render foot()}</PieChart
  >{:else}<RadarChart
    {data}
    config={cfg}
    nameKey="axis"
    bloom={chart.bloom}
    seed={chart.seed}
    animate={chart.animate}
    animationDuration={chart.animationDuration}
    animationDelay={chart.animationDelay}
    easing={chart.easing}
    hoverLift={chart.hoverLift}
    cell={chart.cell}
    falloff={chart.falloff}
    hoverStrength={chart.hoverStrength}
    dimOpacity={chart.dimOpacity}
    rings={chart.radarRings}
    replayToken={rt}
    >{#each series as s (s.key)}<Radar dataKey={s.key} variant={s.variant} />{/each}{@render foot()}</RadarChart
  >{/if}
