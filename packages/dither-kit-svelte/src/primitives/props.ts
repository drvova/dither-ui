// The primitives' props: what a reader imports beside the components (`tsc`
// sees no named export of a `.svelte` file).

import type { Snippet } from "svelte"
import type {
  HTMLAnchorAttributes,
  HTMLAttributes,
  HTMLButtonAttributes,
  HTMLImgAttributes,
  SVGAttributes,
} from "svelte/elements"
import type { CqScale, CqState } from "@dither-ui/kit/engine/containers.ts"
import type { IconName } from "@dither-ui/kit/engine/icons.ts"
import type { PixelColor } from "@dither-ui/kit/engine/pixel.ts"

/** One glyph from the hand-rolled set: 24×24 stroke geometry in currentColor,
 * sized in px (default 16). A11y follows the icon rule — decorative by
 * default, `label` promotes it to role=img with a name. An unknown name is a
 * loud error, never an empty box. */
export type IconProps = {
  /** @docs IconName (glyph list in icons.ts)
   * @default required */
  name: IconName
  /** @docs number (px) */
  size?: number
  /** @docs string (promotes to role=img) */
  label?: string
  strokeWidth?: number
  class?: string
}

/** Where the glyphs' `<symbol>`s are: a sprite file's URL, `""` for a
 * `DitherIconSet` mounted in the page, or `null` (the default) for none,
 * every icon drawing its own paths. Under a sprite each icon is one `<use>`;
 * `null` again inside a subtree that is drawn to an image, which cannot
 * fetch the sprite. */
export type IconSpriteProps = {
  value: string | null
  /** @docs content */
  children?: Snippet
}

/** Stamps the whole set as `<symbol>` sheets once (id: `di-icon-<Name>`) for
 * consumers who want `<use href="#di-icon-Name">` instead of repeated inline
 * svgs — one DOM cost for many glyphs. Renders hidden and aria-hidden; mount
 * it once near the app root and wrap the app in `<IconSprite value="">` so
 * every `DitherIcon` under it uses the sheet. `DitherIcon` needs no sprite
 * and works standalone, so this is opt-in, not a prerequisite. `class` and
 * other attrs fall through to the svg. */
export type IconSetProps = Omit<SVGAttributes<SVGSVGElement>, "children">

/** The anchor, dressed: house underline treatment (hairline, grows its
 * offset, brightens on hover) and inheritable color so it sits in prose. */
type LinkOwn = {
  /** @default required */
  href: string
  /** @docs boolean (target + rel) */
  external?: boolean
  class?: string
  children?: Snippet
}

/** Everything an `<a>` takes (listeners, ARIA) reaches the anchor. */
export type LinkProps = LinkOwn & Omit<HTMLAnchorAttributes, keyof LinkOwn>

/** External link: new-tab semantics done right (`target=_blank rel=noreferrer`)
 * plus the ExternalLink glyph after the label — the pattern every outbound
 * link in this kit follows. */
export type ExternalLinkProps = Omit<LinkProps, "external"> & {
  /** @docs number (px) */
  iconSize?: number
}

type BoxOwn = {
  /** @docs "div" | "section" | "span" | "article" | … */
  as?: string
  class?: string
  children?: Snippet
}

/** Unknown attrs (id, data-*, aria-*) fall through to the element untouched. */
export type BoxProps = BoxOwn & Omit<HTMLAttributes<HTMLElement>, keyof BoxOwn>

export type DitherGridProps = {
  /** Minimum card width; columns auto-fit. Ignored when cols is set.
   * @docs number (minimum card width, columns auto-fit) */
  min?: number
  /** Fixed column count — for deliberate layouts.
   * @docs number (fixed column count, overrides min) */
  cols?: number
  /** Grid gap, any CSS length.
   * @docs string (any CSS length) */
  gap?: string
  class?: string
  /** @docs content */
  children?: Snippet
}

export type SpacerProps = {
  /** @docs "y" | "x" */
  axis?: "x" | "y"
  /** @docs "xs" | "sm" | "md" | "lg" | "xl" (4–40px) */
  size?: "xs" | "sm" | "md" | "lg" | "xl"
  class?: string
}

export type SvgProps = {
  viewBox?: string
  /** @docs string (promotes to role=img) */
  label?: string
  class?: string
  /** @docs content */
  children?: Snippet
}

type ImageOwn = {
  /** @default required */
  src: string
  /** @docs string (empty string = decorative)
   * @default required */
  alt: string
  loading?: "lazy" | "eager"
  decoding?: "async" | "auto" | "sync"
  class?: string
}

/** width/height and anything else an `<img>` takes reach the img. */
export type ImageProps = ImageOwn & Omit<HTMLImgAttributes, keyof ImageOwn>

type ThumbnailOwn = {
  /** @docs string: the picture, cover-fit to the frame
   * @default required */
  src: string
  /** @docs string: the picture's words and the link's name
   * @default required */
  alt: string
  /** @docs string: where the link goes
   * @default required */
  href: string
  /** aspect ratio of the frame, width/height — the house default is phi.
   * @docs string: the frame's width over its height, any CSS aspect-ratio */
  ratio?: string
  /** dither veil cell size in css px.
   * @docs number: the Bayer veil's cell in CSS px */
  veilCell?: number
  /** @docs string: the link's classes; every other link attribute reaches it too
   * @default undefined */
  class?: string
}

/** Everything an `<a>` takes (listeners, ARIA) reaches the link. */
export type ThumbnailProps = ThumbnailOwn & Omit<HTMLAnchorAttributes, keyof ThumbnailOwn | "children">

/** Screen-reader-only content. `focusable` reveals it on keyboard focus with
 * skip-link styling — the pattern for "visible only to whom it matters", and
 * the a11y-floor alternative to `aria-label` when the label must also exist in
 * the reading order. */
type VisuallyHiddenOwn = {
  focusable?: boolean
  class?: string
  children?: Snippet
}

/** Everything a `<span>` takes (a `tabindex`, listeners, ARIA) reaches it. */
export type VisuallyHiddenProps = VisuallyHiddenOwn & Omit<HTMLAttributes<HTMLSpanElement>, keyof VisuallyHiddenOwn>

/** Teleport by name: renders the slot elsewhere in the DOM (dialogs, popovers,
 * toasts escaping `overflow: hidden`). Defaults to `body`; `disabled` renders
 * in place — the SSR/no-portal switch; `defer` waits for the rest of the
 * render, so the target may come later in the same template. */
export type PortalProps = {
  /** @docs string (selector) */
  to?: string
  disabled?: boolean
  /** The portal mounts after the render it is in, so the target may always
   * come later: kept so a caller written for a deferred portal still types.
   * @docs boolean (the target may come later in the markup) */
  defer?: boolean
  /** @docs content */
  children?: Snippet
}

/** Reports its own box size: renders the slot in a plain block and emits
 * `resize` with `{ width, height }` whenever the box changes (first
 * observation included). ResizeObserver-only — without it (jsdom, ancient
 * engines) it simply renders and stays silent rather than guessing. `class`
 * and other attrs fall through to the block untouched. */
export type MeasureProps = Omit<HTMLAttributes<HTMLDivElement>, "onResize"> & {
  /** @docs ({ width, height }) => void
   * @default on box change */
  onResize?: (size: { width: number; height: number }) => void
  children?: Snippet
}

export type InViewProps = {
  rootMargin?: string
  threshold?: number
  once?: boolean
  /** Declared for callers that pass one; not applied (the wrapper has no box). */
  class?: string
  onEnter?: () => void
  onLeave?: () => void
  /** Given the scope: `inView` reads live.
   * @docs ({ inView }) => snippet */
  children?: Snippet<[{ readonly inView: boolean }]>
}

/** Hover (and keyboard focus) state as scoped-slot data — no refs, no manual
 * listeners. Focus is tracked alongside the pointer so keyboard users get the
 * same reveal, which is the whole point of exposing the state at all.
 * `class` and other attrs fall through to the block untouched. */
export type HoverAreaScope = { readonly hovered: boolean; readonly focused: boolean }
export type HoverAreaProps = Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
  /** @docs ({ hovered, focused }) => snippet */
  children?: Snippet<[HoverAreaScope]>
}

/** Fires `outside` when a primary pointer press lands anywhere outside the
 * wrapped content — dropdowns, popovers, dismissing scrims. Listens on
 * `pointerdown` in the capture phase so presses inside nested scroll
 * containers still count; `enabled` gates it without tearing down the node. */
export type ClickOutsideProps = {
  enabled?: boolean
  class?: string
  /** @docs (event) => void: pointerdown outside */
  onOutside?: (event: Event) => void
  /** @docs content */
  children?: Snippet
}

/** Container-level focus highlight: wraps a control group and shows the ring
 * while anything inside holds focus (`focus-within`), so keyboard users can
 * see WHICH group is active — the individual control keeps the global
 * `:focus-visible` floor from styles.css. */
export type FocusRingProps = { class?: string; children?: Snippet }

type FocusScopeOwn = {
  autofocus?: boolean
  trapped?: boolean
  restoreFocus?: boolean
  class?: string
  children?: Snippet
}

export type FocusScopeProps = FocusScopeOwn & Omit<HTMLAttributes<HTMLDivElement>, keyof FocusScopeOwn>

export type IslandProps = {
  /** Expanded state (with `onUpdateModelValue`).
   * @docs boolean (with onUpdateModelValue): expanded */
  modelValue?: boolean
  /** @docs string: compact row text */
  label?: string
  /** @docs PixelColor: status dot */
  color?: PixelColor
  /** Pulse the status dot while collapsed.
   * @docs boolean: pulse the dot while collapsed */
  live?: boolean
  class?: string
  onUpdateModelValue?: (value: boolean) => void
  /** The compact row's content, in place of `label`.
   * @docs snippet (children: the detail panel) */
  compact?: Snippet
  /** @docs snippet (children: the detail panel) */
  children?: Snippet
}

type OverlayOwn = {
  dim?: "none" | "soft" | "medium" | "strong"
  interactive?: boolean
  class?: string
  children?: Snippet
}

/** Listeners (a dismissable scrim's click) and attributes reach the layer. */
export type OverlayProps = OverlayOwn & Omit<HTMLAttributes<HTMLDivElement>, keyof OverlayOwn>

/** A native `button` (type=button so it never submits a form by accident)
 * with the house press affordance, a short scale-down under the
 * finger/Enter key, that looks like a button out of the box: `solid` (ink
 * on the page, the default), `outline`, `ghost`, or `plain`, the bare base
 * with no look of its own for a caller that draws every pixel. Focus wears
 * the theme's ring; `disabled` behaves natively. For the dithered,
 * blooming, canvas-filled version see DitherButton. */
export type PressableVariant = "solid" | "outline" | "ghost" | "plain"

type PressableOwn = {
  variant?: PressableVariant
  type?: "button" | "submit" | "reset"
  disabled?: boolean
  class?: string
  children?: Snippet
}

/** Everything a `<button>` takes (listeners, ARIA) reaches the button. */
export type PressableProps = PressableOwn & Omit<HTMLButtonAttributes, keyof PressableOwn>

/** Click-to-copy around any trigger content. The scoped slot gets
 * `{ copied, copy }` so the trigger can render its own feedback, and a polite
 * aria-live region announces the result for screen readers. The default slot
 * content should be a real control (button/link) — this wrapper adds the
 * clipboard behavior and the announcement, not the semantics. */
export type ClipboardScope = { readonly copied: boolean; copy: () => Promise<void> }
export type ClipboardProps = {
  /** @default required */
  value: string
  disabled?: boolean
  /** @docs (value) => void
   * @default on success */
  onCopied?: (value: string) => void
  children?: Snippet<[ClipboardScope]>
}

/** One-tap copy around a piece of text: the value travels through the shared
 * Clipboard primitive (live-region announcement included), the trigger is an
 * icon button that flips Copy → Check. */
export type CopyableTextProps = {
  /** @default required */
  value?: string
  /** @docs string (aria) */
  label?: string
  /** @docs number (px) */
  size?: number
  class?: string
  children?: Snippet<[{ readonly copied: boolean }]>
}

export type DitherKbdProps = {
  /** @default undefined */
  class?: string
  /** @docs content */
  children?: Snippet
}

export type KbdComboProps = {
  /** @default ['⌘', 'K'] */
  keys?: string[]
  separator?: string
  class?: string
}

export type DitherScrollAreaProps = {
  /** @default undefined */
  class?: string
  /** @docs content */
  children?: Snippet
}

/** App frame: topbar over an aside + content pair, optional statusbar under.
 * Regions render only when their slot is filled — the grid adapts. Its
 * content is the page's main; inside a page's own main (a docs preview, an
 * embedded frame) it is a plain block, the same nodes moved, never
 * remounted: a page holds one main. */
export type DitherShellProps = {
  /** true draws the embedded card chrome — border, rounding, clip.
   * @docs boolean (embedded card chrome: border, rounding, clip) */
  frame?: boolean
  class?: string
  /** @docs snippet (children: content) */
  topbar?: Snippet
  /** @docs snippet (children: content) */
  aside?: Snippet
  /** @docs snippet (children: content) */
  statusbar?: Snippet
  /** @docs snippet (children: content) */
  children?: Snippet
}

/** What children receive: the resolution plus the measured content box.
 * Each member reads the container as it is now, so a child that reads one
 * follows it. */
export type ContainerScope = CqState & { width: number; height: number }

export type DitherContainerProps = {
  /** Bucket scale in container px — declaration order irrelevant.
   * @docs CqScale: Record<name, min | { min?, max? }>; min inclusive, max exclusive, order irrelevant
   * @default CONTAINER_SCALE (xs 0, sm 240, md 360, lg 520, xl 720) */
  scale?: CqScale
  /** Quantize `--cq-w` / `--cq-h` to this many px (0 = continuous).
   * @docs number: quantize --cq-w to this px (0 = continuous) */
  step?: number
  /** Native `container-name` for `@container` rules in children's styles.
   * @docs string: native container-name for children's \@container rules */
  name?: string
  /** @docs element tag */
  as?: string
  /** @docs passthrough class */
  class?: string
  /** @docs snippet of { width, height, size, index, matches }: measured content box (what \@container sees), active
   *   bucket, its ordinal, every matching bucket */
  children?: Snippet<[ContainerScope]>
}

export type Crumb = { label: string; href?: string }

export type DitherBreadcrumbProps = {
  /** @docs { label; href? }[] */
  items: Crumb[]
  separator?: string
  class?: string
}

export type DitherToolbarProps = {
  /** @default undefined */
  label?: string
  /** @docs content */
  children?: Snippet
}

/** Invisible edge strip that opens a drawer on a directional swipe —
 * swipe inward from the edge the drawer lives on. */
export type DitherSwipeAreaProps = {
  /** Which edge the drawer slides in from. */
  side?: "right" | "left" | "bottom"
  /** Strip thickness in px. */
  size?: number
  /** Swipe distance in px that commits the open. */
  threshold?: number
  disabled?: boolean
  onOpen?: () => void
}

export type DitherCollapsibleProps = {
  title: string
  modelValue?: boolean
  color?: PixelColor
  onUpdateModelValue?: (value: boolean) => void
  /** @docs content */
  children?: Snippet
}

export type AccordionItem = { value: string; title: string }

export type DitherAccordionProps = {
  /** @docs { value: string; title: string }[] */
  items: AccordionItem[]
  modelValue: string | string[]
  type?: "single" | "multiple"
  color?: PixelColor
  onUpdateModelValue?: (value: string | string[]) => void
  /** Each panel's content, by its item's `value` (a slot per item). */
  slots?: Record<string, Snippet>
}

/** Hairline rule. Horizontal renders a real `hr` (separator semantics come
 * for free); vertical is a flex-row citizen that stretches to the row height.
 * Both announce `role="separator"` with the right orientation. */
export type DividerProps = {
  orientation?: "horizontal" | "vertical"
  class?: string
}
