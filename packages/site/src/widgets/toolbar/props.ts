import type { AgentActivity } from "@/features/agent/tools"

/** What the bar hands whoever holds it. */
export type ToolbarApi = {
  /** The tour's own key: its last stop points at it. */
  readonly guideKey: HTMLButtonElement | null
}

export type ToolbarProps = {
  sidebarOpen: boolean
  /** The chat's column is showing. */
  chatOpen: boolean
  /** The panel of properties and layers is showing. */
  panelOpen: boolean
  libraryOpen: boolean
  /** What the agent is doing, shown on its key (the panel may be closed). */
  agentState?: AgentActivity
  onUpdateSidebarOpen?: (open: boolean) => void
  onUpdateChatOpen?: (open: boolean) => void
  onUpdatePanelOpen?: (open: boolean) => void
  onUpdateLibraryOpen?: (open: boolean) => void
  onGuide?: () => void
  ref?: (api: ToolbarApi) => void
}
