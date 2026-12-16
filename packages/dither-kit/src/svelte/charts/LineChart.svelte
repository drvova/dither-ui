<!-- Composable dither **line** chart: `<Line>` series with a glow under the line. -->
<script lang="ts">
  import CartesianChart from "./CartesianChart.svelte"
  import type { CartesianChartProps } from "./props"

  let props: CartesianChartProps = $props()
</script>

<CartesianChart chartType="line" {...props} />
