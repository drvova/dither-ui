<!-- A line chart's series: a glow band hugging its line. -->
<script lang="ts">
  import CartesianSeries from "./CartesianSeries.svelte"
  import type { LineProps } from "./props"

  let props: LineProps = $props()
</script>

<CartesianSeries part="Line" kind="line" {...props} />
