// The navigation family's props, and the types a reader imports beside the
// components (`tsc` sees no named export of a `.svelte` file).

import type { Snippet } from "svelte"
import type { HTMLButtonAttributes } from "svelte/elements"
import type { PixelColor } from "@dither-ui/kit/engine/pixel.ts"

export type SidebarVariant = "default" | "floating" | "inset" | "washed"
export type SidebarCollapse = "rail" | "hide" | "none"
export type SidebarDensity = "default" | "compact"

/** What a sidebar (or a rail) tells the items inside it: whether it shows
 * its icon rail (items fold their labels) and whether it asked for compact
 * rows. */
export type SidebarContext = { collapsed: () => boolean; compact: () => boolean }

export type DitherSidebarProps = {
  /** Collapsed state (with `onUpdateModelValue`). Meaning depends on `collapse` mode.
   * @docs boolean: collapsed (with onUpdateModelValue) */
  modelValue?: boolean
  onUpdateModelValue?: (collapsed: boolean) => void
  label?: string
  /** default: edge panel · floating: detached card · inset: bare · washed: dither gradient chrome. */
  variant?: SidebarVariant
  /** rail: folds to icons · hide: folds away entirely · none: no toggle. */
  collapse?: SidebarCollapse
  /** Which edge it sits on — flips the border. */
  side?: "left" | "right"
  /** compact tightens rows — dense trees, inspector panels. */
  density?: SidebarDensity
  /** Hide the built-in rail toggle (permanent rail: collapse="rail" + modelValue).
   * @docs boolean (false: permanent rail) */
  toggle?: boolean
  /** Wash color for variant="washed".
   * @docs PixelColor (for variant="washed") */
  washColor?: PixelColor
  class?: string
  header?: Snippet
  footer?: Snippet
  /** @docs content */
  children?: Snippet
}

export type DitherSidebarGroupProps = {
  /** @docs string: folds to a hairline on the rail
   * @default undefined */
  label?: string
  /** @docs content */
  children?: Snippet
}

type SidebarItemOwn = {
  label: string
  active?: boolean
  color?: PixelColor
  /** Right-aligned count — folds to a colored dot on the icon rail.
   * @docs string | number: dot on the rail
   * @default undefined */
  badge?: string | number
  onSelect?: () => void
  /** Leading icon; a small square without one. */
  icon?: Snippet
  class?: string
}

/** Everything a `<button>` takes (listeners, ARIA) reaches the button. */
export type DitherSidebarItemProps = SidebarItemOwn & Omit<HTMLButtonAttributes, keyof SidebarItemOwn | "children">

export type DitherSidebarSubProps = {
  /** Open state (with `onUpdateModelValue`).
   * @docs boolean (with onUpdateModelValue) */
  modelValue?: boolean
  label: string
  onUpdateModelValue?: (open: boolean) => void
  /** Leading icon; a small square without one. */
  icon?: Snippet
  /** @docs content */
  children?: Snippet
}

export type DitherRailProps = {
  /** @docs string (aria-label for the nav landmark) */
  label?: string
  /** Which edge it sits on — flips the border.
   * @docs "left" | "right" (flips the border edge) */
  side?: "left" | "right"
  class?: string
  /** @docs Snippet (items, labels fold automatically) */
  header?: Snippet
  /** @docs Snippet (items, labels fold automatically) */
  footer?: Snippet
  /** @docs Snippet (items, labels fold automatically) */
  children?: Snippet
}

export type NavMenuItem = { label: string; href?: string }

export type DitherNavMenuProps = {
  /** @docs { label: string; href?: string }[] */
  items: NavMenuItem[]
  modelValue: string
  color?: PixelColor
  /** Its name as a landmark, apart from the page's other navigation. */
  label?: string
  onUpdateModelValue?: (value: string) => void
}

export type DitherPaginationProps = {
  /** @docs number (with onUpdatePage) */
  page: number
  onUpdatePage?: (page: number) => void
  /** @docs number (page count) */
  total: number
  /** @docs number (pages either side) */
  siblings?: number
  class?: string
}

export type DitherVideoPlayerProps = {
  /** @docs string: no src renders an honest empty face
   * @default undefined */
  src?: string
  /** @default undefined */
  poster?: string
  /** @docs string: accessible name */
  label?: string
  /** @docs PixelColor: scrubber and volume hue */
  color?: PixelColor
  class?: string
}

export type PreviewRailItem = { value: string; label: string; hint?: string; color?: PixelColor }

export type PreviewRailProps = {
  /** @docs { value, label, hint?, color? }[]
   * @default required */
  items: PreviewRailItem[]
  /** @docs string (with onUpdateModelValue): active destination
   * @default undefined */
  modelValue?: string
  /** Pyramid falloff radius in px.
   * @docs number (px): pyramid falloff radius */
  range?: number
  /** Screen edge the rail hugs; the preview floats toward the other side.
   * @docs "left" | "right": edge the rail hugs */
  side?: "left" | "right"
  class?: string
  onUpdateModelValue?: (value: string) => void
  /** What the floating preview shows for an item, in place of its label and hint.
   * @docs Snippet<[{ item }]> (custom preview content)
   * @default label + hint */
  preview?: Snippet<[{ item: PreviewRailItem }]>
}
