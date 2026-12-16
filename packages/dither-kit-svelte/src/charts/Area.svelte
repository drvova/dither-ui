<!-- An area chart's series: filled from its value line down to its floor. -->
<script lang="ts">
  import CartesianSeries from "./CartesianSeries.svelte"
  import type { AreaProps } from "./props"

  let props: AreaProps = $props()
</script>

<CartesianSeries part="Area" kind="area" {...props} />
