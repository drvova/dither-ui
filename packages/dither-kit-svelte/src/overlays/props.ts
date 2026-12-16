// The overlays family's props, and the types a reader imports beside the
// components (`tsc` sees no named export of a `.svelte` file).

import type { Snippet } from "svelte"
import type { DrawerSide } from "@dither-ui/kit/engine/drawer.ts"
import type { NotificationStackVariant } from "@dither-ui/kit/engine/notification-stack.ts"
import type { PixelColor } from "@dither-ui/kit/engine/pixel.ts"
import type { WalletAction } from "@dither-ui/kit/engine/wallet.ts"

export type { DrawerSide, NotificationStackVariant, WalletAction }

export type DitherDialogProps = {
  open: boolean
  /** @default undefined */
  title?: string
  /** @default undefined */
  description?: string
  closeOnBackdrop?: boolean
  class?: string
  onClose?: () => void
  footer?: Snippet
  /** @docs content */
  children?: Snippet
}

export type DitherAlertDialogProps = {
  open: boolean
  title: string
  /** @default undefined */
  description?: string
  confirmLabel?: string
  cancelLabel?: string
  danger?: boolean
  onConfirm?: () => void
  onCancel?: () => void
}

/** Nested-drawer channel: a child drawer tells its parent (or an app-level
 * DitherDrawerIndent) to push back while it is open. */
export type DrawerChannel = { notify: (delta: number) => void }

export type DitherDrawerProps = {
  open: boolean
  side?: DrawerSide
  /** @default undefined */
  title?: string
  /** Swipe-to-dismiss gesture on the panel: where the swipe would carry it
   * decides, as it is let go (the panel does not follow the finger).
   * @docs boolean: swipe to dismiss, momentum decides */
  swipe?: boolean
  /** Bottom sheets only: preset visible heights (0..1 viewport fraction, >1 px).
   * @docs number[]: ≤1 vh fraction, >1 px (bottom)
   * @default undefined */
  snapPoints?: number[]
  /** Active snap point (with `onUpdateSnapPoint`). Defaults to the first.
   * @docs number (with onUpdateSnapPoint)
   * @default first snap */
  snapPoint?: number
  /** false renders no backdrop and leaves the page interactive.
   * @docs boolean (false: no backdrop, page stays live) */
  modal?: boolean
  /** false keeps the drawer open on backdrop clicks (Escape still closes).
   * @docs boolean (false: backdrop click ignored) */
  dismissible?: boolean
  onClose?: () => void
  onUpdateSnapPoint?: (snap: number) => void
  /** @docs content */
  children?: Snippet
}

export type DitherDrawerIndentProps = { class?: string; children?: Snippet }

type Item = {
  label?: string
  danger?: boolean
  disabled?: boolean
  divider?: boolean
}

export type MenuItem = Item

export type DitherMenuProps = {
  items: MenuItem[]
  onSelect?: (label: string) => void
  /** The trigger's label.
   * @docs content */
  children?: Snippet
}

export type MenubarItem = Item

export type MenubarMenu = { label: string; items: MenubarItem[] }

export type DitherMenubarProps = {
  /** @docs { label: string; items: MenubarItem[] }[] */
  menus: MenubarMenu[]
  onSelect?: (menu: string, item: string) => void
}

export type ContextMenuItem = Item

export type DitherContextMenuProps = {
  items: ContextMenuItem[]
  onSelect?: (label: string) => void
  /** @docs content */
  children?: Snippet
}

export type DitherPopoverProps = {
  open: boolean
  align?: "start" | "center" | "end"
  onClose?: () => void
  /** What opens the popover; it stays in the flow. */
  trigger?: Snippet
  /** @docs content */
  children?: Snippet
}

export type DitherTooltipProps = {
  text: string
  delay?: number
  /** @docs content */
  children?: Snippet
}

export type DitherPreviewCardProps = {
  delay?: number
  /** What the card hangs from: hovering or focusing it shows the card. */
  trigger?: Snippet
  /** @docs content */
  children?: Snippet
}

export type DitherToasterProps = Record<never, never>

export type NotificationItem = {
  id: string
  title: string
  body?: string
  time?: string
  /** Text glyph for the leading icon box; omit for a dithered color dot. */
  icon?: string
  color?: PixelColor
}

export type NotificationStackProps = {
  /** @docs { id, title, body?, time?, icon?, color? }[]
   * @default required */
  items: NotificationItem[]
  /** Pinned-open state (with `onUpdateModelValue`); hover and focus expand transiently.
   * @docs boolean (with onUpdateModelValue): pinned open; hover/focus expand transiently */
  modelValue?: boolean
  onUpdateModelValue?: (expanded: boolean) => void
  /** @docs number: cards shown in the stack and list */
  maxVisible?: number
  /** @docs string: header + toggle aria-label */
  collapsedLabel?: string
  /** @docs string: view-all button text */
  expandedLabel?: string
  /** @docs string: empty-state card */
  emptyLabel?: string
  /** @docs "stack" | "fan" | "condensed": collapsed silhouette */
  variant?: NotificationStackVariant
  /** @docs PixelColor: icon fallback tint */
  color?: PixelColor
  /** @docs () when view-all is pressed */
  onViewall?: () => void
  class?: string
}

export type CenterMorphModalProps = {
  open: boolean
  /** @docs string (accessible name) */
  label?: string
  closeOnBackdrop?: boolean
  class?: string
  onClose?: () => void
  /** @docs content */
  children?: Snippet
}

export type EllipsisTooltipProps = {
  enabled?: boolean
  as?: string
  class?: string
  /** @docs content */
  children?: Snippet
}

export type WalletAccount = {
  value: string
  label: string
  address: string
  balance: number
  /** Percent change; sign picks the pill color. */
  change?: number
  color?: PixelColor
}

export type WalletCardProps = {
  /** @docs { value, label, address, balance, change?, color? }[]
   * @default required */
  accounts: WalletAccount[]
  /** @docs string (with onUpdateModelValue): selected account
   * @default first account */
  modelValue?: string
  /** Override the active account's balance.
   * @docs number: override the active account's numbers
   * @default account data */
  balance?: number
  /** Override the active account's change.
   * @docs number: override the active account's numbers
   * @default account data */
  change?: number
  /** @docs string: balance prefix */
  currency?: string
  /** Start with the balance masked.
   * @docs boolean: start masked */
  defaultHidden?: boolean
  searchPlaceholder?: string
  /** Recent queries listed in the morphed-open search panel.
   * @docs string[]: recent queries in the search panel
   * @default undefined */
  recent?: string[]
  /** Show an unread pulse on the bell.
   * @docs boolean: unread pulse on the bell */
  notifications?: boolean
  /** @docs PixelColor: card accent */
  color?: PixelColor
  class?: string
  onUpdateModelValue?: (value: string) => void
  /** @docs ("send" | "deposit" | "swap" | "buy") */
  onAction?: (name: WalletAction) => void
  /** Live query text on every keystroke.
   * @docs (query), live text on every keystroke */
  onSearch?: (query: string) => void
  /** Committed query — Enter or a recent row.
   * @docs (query) on Enter or a recent row */
  onSubmit?: (query: string) => void
  /** @docs () when the bell is pressed */
  onNotify?: () => void
}

export type CrosshairProps = {
  /** @docs string (hex) */
  color?: string
  /** @docs number (px) */
  thickness?: number
  class?: string
  /** @docs content */
  children?: Snippet
}
