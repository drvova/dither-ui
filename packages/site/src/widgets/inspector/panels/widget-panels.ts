// A widget frame's panel for every widget kind, each typed to its own widget.
import AvatarPanel from "./AvatarPanel.svelte"
import ButtonPanel from "./ButtonPanel.svelte"
import ComponentPanel from "./ComponentPanel.svelte"
import GradientPanel from "./GradientPanel.svelte"
import ImagePanel from "./ImagePanel.svelte"
import ReelPanel from "./ReelPanel.svelte"
import ScreenPanel from "./ScreenPanel.svelte"
import type { WidgetPanels } from "./types"

export const WIDGET_PANELS: WidgetPanels = {
  avatar: AvatarPanel,
  button: ButtonPanel,
  component: ComponentPanel,
  screen: ScreenPanel,
  image: ImagePanel,
  gradient: GradientPanel,
  reel: ReelPanel,
}
