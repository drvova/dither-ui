<!-- Composable dither **bar** chart: `<Bar>` series, grouped or stacked. -->
<script lang="ts">
  import CartesianChart from "./CartesianChart.svelte"
  import type { CartesianChartProps } from "./props"

  let props: CartesianChartProps = $props()
</script>

<CartesianChart chartType="bar" {...props} />
