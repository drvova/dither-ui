// The agent panel's parts' contracts: what the page holds of the panel, the
// composer's field, the draft the panel hands the composer, an edit under
// way, and the trays over the input with their changes bar.
import type { Snippet } from "svelte"
import type { Queued, Attachment } from "./model/compose"
import type { HarnessMenus, Queue } from "./model/composer"
import type { Slash } from "./model/slash"
import type { Changed } from "./model/steps"
import type { Entry, Todo } from "./model/thread"

export type AgentPanelApi = { focus: () => void }
export type ComposerApi = { focus: () => void; blur: () => void }

/** The message being written: its words, what it carries, a line about it. */
export type Draft = {
  text: () => string
  setText: (text: string) => void
  attachments: () => Attachment[]
  setAttachments: (atts: Attachment[]) => void
  notice: () => string
  setNotice: (text: string) => void
}
/** Your earlier message, taken back to change and send again from there. */
export type Editing = { at: number; turn: number; was: string; restore: boolean; restorable: boolean }
export type Approval = Extract<Entry, { kind: "approval" }>

export type ComposerProps = HarnessMenus & {
  draft: Draft
  /** What sending does now, in the field's words. */
  placeholder: string
  busy: boolean
  /** A turn runs or a prompt waits: Esc stops. */
  stoppable: boolean
  touch: boolean
  bridgeOpen: boolean
  commands: Slash[]
  /** The frames handed over with the message. */
  context: Changed[]
  editing: Editing | null
  /** What was sent so far, for Up and Down. */
  sent: string[]
  queue: Queue
  /** The permission prompt that waits, and when it came up. */
  asking: Approval | null
  askedAt: () => number
  /** The thread's top edge: a menu is as tall as the room under it. */
  roomTop: () => number | undefined
  trays: Snippet
  ref?: (api: ComposerApi) => void
  refocus: () => void
  onSend: (text?: string, now?: boolean) => void
  onAnswer: (entry: Approval, id: string) => void
  onResume: () => void
  /** Alt+Up: the last queued message back into the field. */
  onUnqueue: () => void
  onStop: () => void
  onCancelEdit: () => void
  onEditing: (ed: Editing) => void
  /** Ctrl+O: every step of the thread open, or every one closed. */
  onToggleSteps: () => void
  onDropContext: (id: string) => void
  onConnect: () => void
  onMode: (id: string) => void
}

/** The keys of what the turn changed on the canvas. */
type ChangesKeys = {
  /** The frame just undone, by name, which can go back as the turn left it. */
  putBack?: string | null
  /** Frames still on the canvas (a removed one has nothing to show). */
  shown: (id: string) => boolean
  onUndo?: () => void
  onKeep?: () => void
  onShow?: (id: string) => void
  onUndoFrame?: (id: string) => void
  onKeepFrame?: (id: string) => void
  onPutBack?: () => void
}
export type ChangesBarProps = ChangesKeys & {
  changes: { frames: Changed[] }
  /** The frames listed (the trays keep it across turns). */
  open: boolean
  onOpen: (open: boolean) => void
}

export type TurnTraysProps = ChangesKeys & {
  /** Next prompts to offer, one tap each. */
  next: string[]
  todos: Todo[] | null
  queue: Queued[]
  /** The queue waits after a stop until Send next or a new message. */
  paused: boolean
  /** The run, while it lasts; `stuck`: a stop the harness has not answered. */
  run: { doing: string; time: string; stopping: boolean; stuck: boolean } | null
  changes: ChangesBarProps["changes"] | null
  onAsk?: (text: string) => void
  onStop?: () => void
  onForceStop?: () => void
  onUnqueue?: (id: string) => void
  onEditQueued?: (id: string) => void
  onSendNow?: (id: string) => void
  onMoveUp?: (id: string) => void
  onClearQueue?: () => void
  onResume?: () => void
}
