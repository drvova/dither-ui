<!-- The legend layer: where it stands and whether a click hides a series. -->
<script lang="ts">
  import Segmented from "@/shared/ui/Segmented.svelte"
  import Toggle from "@/shared/ui/Toggle.svelte"
  import type { LayerPanelProps } from "./types"

  const LEGEND_ALIGNS = ["left", "center", "right"] as const

  let props: LayerPanelProps = $props()
</script>

<Segmented
  modelValue={props.chart.legend.align}
  options={LEGEND_ALIGNS}
  label="align"
  onUpdateModelValue={(v) => (props.chart.legend.align = v)}
/>
<Toggle
  modelValue={props.chart.legend.clickable}
  label="clickable"
  onUpdateModelValue={(v) => (props.chart.legend.clickable = v)}
/>
