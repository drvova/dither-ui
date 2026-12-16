<!-- The frame itself: its name and box, then its chart's rows or its widget's panel. -->
<script lang="ts">
  import NumberField from "@/shared/ui/NumberField.svelte"
  import Text from "../ui/Text.svelte"
  import ChartPanel from "./ChartPanel.svelte"
  import type { LayerPanelProps } from "./types"
  import WidgetPanel from "./WidgetPanel.svelte"

  let props: LayerPanelProps = $props()
</script>

<Text label="name" name="artboard-name" value={props.artboard.name} set={(v) => (props.artboard.name = v)} />
<div class="prop-pairs">
  <NumberField modelValue={props.artboard.x} label="X" onUpdateModelValue={(v) => (props.artboard.x = v)} />
  <NumberField modelValue={props.artboard.y} label="Y" onUpdateModelValue={(v) => (props.artboard.y = v)} />
  <NumberField modelValue={props.artboard.w} label="W" min={260} onUpdateModelValue={(v) => (props.artboard.w = v)} />
  <NumberField modelValue={props.artboard.h} label="H" min={200} onUpdateModelValue={(v) => (props.artboard.h = v)} />
</div>
{#if props.artboard.widget}<WidgetPanel artboard={props.artboard} widget={props.artboard.widget} />{:else}<ChartPanel
    chart={props.chart}
  />{/if}
