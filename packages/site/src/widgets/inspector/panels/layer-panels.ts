// Every layer kind's panel: a kind without one is a type error.
import FramePanel from "./FramePanel.svelte"
import GridPanel from "./GridPanel.svelte"
import LegendPanel from "./LegendPanel.svelte"
import PiePanel from "./PiePanel.svelte"
import SeriesPanel from "./SeriesPanel.svelte"
import TooltipPanel from "./TooltipPanel.svelte"
import type { LayerPanels } from "./types"
import XAxisPanel from "./XAxisPanel.svelte"
import YAxisPanel from "./YAxisPanel.svelte"

export const LAYER_PANELS: LayerPanels = {
  root: FramePanel,
  series: SeriesPanel,
  pie: PiePanel,
  grid: GridPanel,
  xAxis: XAxisPanel,
  yAxis: YAxisPanel,
  legend: LegendPanel,
  tooltip: TooltipPanel,
}
