<!-- Composable dither **area** chart. Compose `<Area>`, `<Grid>`, axes, ... inside. -->
<script lang="ts">
  import CartesianChart from "./CartesianChart.svelte"
  import type { CartesianChartProps } from "./props"

  let props: CartesianChartProps = $props()
</script>

<CartesianChart chartType="area" {...props} />
