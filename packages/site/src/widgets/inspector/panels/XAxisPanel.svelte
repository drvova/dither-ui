<!-- The x axis layer: its ticks' gap and count. -->
<script lang="ts">
  import NumberField from "@/shared/ui/NumberField.svelte"
  import type { LayerPanelProps } from "./types"

  let props: LayerPanelProps = $props()
</script>

<NumberField
  modelValue={props.chart.xAxis.tickMargin}
  label="tick gap"
  min={0}
  onUpdateModelValue={(v) => (props.chart.xAxis.tickMargin = v)}
/>
<NumberField
  modelValue={props.chart.xAxis.maxTicks}
  label="max ticks"
  min={1}
  max={20}
  onUpdateModelValue={(v) => (props.chart.xAxis.maxTicks = v)}
/>
