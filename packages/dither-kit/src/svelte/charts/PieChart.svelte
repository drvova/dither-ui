<!-- Composable dither **pie / donut** chart. Compose `<Pie>`, `<Legend>`, ... inside. -->
<script lang="ts">
  import PolarChart from "./PolarChart.svelte"
  import type { PolarChartProps } from "./props"

  let props: PolarChartProps = $props()
</script>

<PolarChart chartType="pie" {...props} />
