<!-- A widget frame's panel, picked by its widget's kind. -->
<script lang="ts">
  import type { Component } from "svelte"
  import type { Artboard } from "@/entities/artboard"
  import type { WidgetModel } from "@/entities/widget"
  import type { WidgetPanelProps } from "./types"
  import { WIDGET_PANELS } from "./widget-panels"

  let { artboard, widget }: { artboard: Artboard; widget: WidgetModel } = $props()
  // The table pairs each kind with its own panel; the widget is of that kind.
  const Panel = $derived(WIDGET_PANELS[widget.kind] as Component<WidgetPanelProps>)
</script>

<Panel {artboard} {widget} />
