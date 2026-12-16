<!-- The tooltip layer: its look. -->
<script lang="ts">
  import Segmented from "@/shared/ui/Segmented.svelte"
  import type { LayerPanelProps } from "./types"

  const TOOLTIP_VARIANTS = ["default", "frosted-glass"] as const

  let props: LayerPanelProps = $props()
</script>

<Segmented
  modelValue={props.chart.tooltip.variant}
  options={TOOLTIP_VARIANTS}
  label="variant"
  onUpdateModelValue={(v) => (props.chart.tooltip.variant = v)}
/>
