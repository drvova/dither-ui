<!-- The plot of a chart root: its print (or the precompiled image in its
  place) at the margins, the bloom over it (a blurred additive copy of the
  print, an SVG filter of the CSS one the canvas wore), then its marks, what
  answers the pointer. A print is one markup string (`printMarkup`): the
  engine's own path commands, hex colours, numbers and a PNG data URI,
  nothing a reader wrote. -->
<svelte:options namespace="svg" />

<script lang="ts">
  import type { Snippet } from "svelte"
  import type { ChartContextValue, PolarChartContextValue } from "@dither-ui/kit/engine/chart-types.ts"
  import { bloomOf } from "@dither-ui/kit/engine/dither-paint.ts"

  type Plotted = Pick<
    ChartContextValue & PolarChartContextValue,
    "margins" | "plot" | "precompiled" | "bloom" | "bloomOnHover"
  >

  let { chart, children, marks }: { chart: Plotted; children: Snippet; marks?: Snippet } = $props()

  const id = $props.id()
  const bloom = $derived(bloomOf(chart.bloom))
</script>

<g transform={`translate(${chart.margins.left},${chart.margins.top})`}>
  {#if chart.precompiled}
    <image
      href={chart.precompiled}
      width={chart.plot.width}
      height={chart.plot.height}
      preserveAspectRatio="none"
      style="image-rendering: pixelated"
      aria-hidden="true"
    />
  {:else}
    <g id={`${id}-print`}>{@render children()}</g>
    {#if bloom}
      <filter id={`${id}-bloom`} x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB">
        <feGaussianBlur stdDeviation={bloom.blur} />
        <feComponentTransfer>
          <feFuncR type="linear" slope={bloom.brightness} />
          <feFuncG type="linear" slope={bloom.brightness} />
          <feFuncB type="linear" slope={bloom.brightness} />
        </feComponentTransfer>
        <feColorMatrix type="saturate" values={String(bloom.saturate)} />
      </filter>
      <use
        href={`#${id}-print`}
        class="dk-chart-bloom"
        filter={`url(#${id}-bloom)`}
        style={`opacity: ${bloom.opacity}; mix-blend-mode: ${bloom.blend}`}
        aria-hidden="true"
      />
    {/if}
  {/if}
  {@render marks?.()}
</g>
