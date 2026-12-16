<!-- Composable dither **radar** chart. Compose `<Radar>` series, `<Legend>`, ... inside. -->
<script lang="ts">
  import PolarChart from "./PolarChart.svelte"
  import type { PolarChartProps } from "./props"

  let props: PolarChartProps = $props()
</script>

<PolarChart chartType="radar" {...props} />
