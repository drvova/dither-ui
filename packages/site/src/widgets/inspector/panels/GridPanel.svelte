<!-- The grid layer: which lines, their dash and how many. -->
<script lang="ts">
  import NumberField from "@/shared/ui/NumberField.svelte"
  import Toggle from "@/shared/ui/Toggle.svelte"
  import Text from "../ui/Text.svelte"
  import type { LayerPanelProps } from "./types"

  let props: LayerPanelProps = $props()
</script>

<div class="flex gap-4">
  <Toggle
    modelValue={props.chart.grid.horizontal}
    label="horizontal"
    onUpdateModelValue={(v) => (props.chart.grid.horizontal = v)}
  />
  <Toggle
    modelValue={props.chart.grid.vertical}
    label="vertical"
    onUpdateModelValue={(v) => (props.chart.grid.vertical = v)}
  />
</div>
<Text
  label="dash"
  name="grid-dash"
  value={props.chart.grid.dash}
  set={(v) => (props.chart.grid.dash = v)}
  placeholder="3 3"
/>
<NumberField
  modelValue={props.chart.grid.tickCount}
  label="lines"
  min={1}
  max={12}
  onUpdateModelValue={(v) => (props.chart.grid.tickCount = v)}
/>
