// Generated from @dither-ui/kit/solid/DitherTabs.tsx by packages/restyle/src/stylex-layer-solid.ts: edit that
// file, then npx rs test -u packages/dither-kit-stylex/tests/stylex-layer-solid.spec.ts
import {
  type Accessor,
  createContext,
  createEffect,
  createMemo,
  createSignal,
  createUniqueId,
  For,
  type JSX,
  mergeProps,
  on,
  onCleanup,
  onMount,
  Show,
} from "solid-js"
import { kitFromSeed } from "@dither-ui/kit/engine/dither-paint.ts"
import { type PixelColor } from "@dither-ui/kit/engine/pixel.ts"
import { cn, type StyleProp } from "./lib"
import { useDitherMatrix } from "@dither-ui/kit/solid/runtime/screen.ts"
import { paintUnderline, paintWash } from "@dither-ui/kit/engine/surface-paint.ts"
import { tabKeys } from "@dither-ui/kit/engine/keys.ts"
import * as stylex from "@stylexjs/stylex"

const styles = stylex.create({
  text: {
    borderRadius: "0.25rem",
    borderStyle: "solid",
    borderWidth: "1px",
    borderColor: "color-mix(in oklab, var(--border) 60%, transparent)",
    paddingInline: "0.25rem",
    fontSize: "10px",
    color: "var(--muted-foreground)",
    fontVariantNumeric: "   tabular-nums ",
  },
  frame: { position: "relative" },
  flex: { display: "flex", gap: "1rem" },
  relative: { position: "relative", display: "flex", flexDirection: "column" },
  relative2: { position: "relative", display: "flex" },
  gap1: {
    gap: "0.25rem",
    borderRadius: "var(--radius)",
    borderStyle: "solid",
    borderWidth: "1px",
    borderColor: "color-mix(in oklab, var(--border) 60%, transparent)",
    padding: "0.25rem",
  },
  itemsCenter: { alignItems: "center" },
  gap12: { gap: "0.25rem", paddingLeft: "0.75rem" },
  gap4: { gap: "1rem" },
  gap13: { gap: "0.25rem" },
  button: {
    position: "relative",
    zIndex: "10",
    display: "flex",
    alignItems: "center",
    gap: "0.375rem",
    fontSize: "12px",
    transitionProperty: "color, background-color, border-color, outline-color, text-decoration-color, fill, stroke",
    transitionTimingFunction: "cubic-bezier(0.4, 0, 0.2, 1)",
    transitionDuration: "150ms",
    boxShadow: { default: null, ":focus-visible": "0 0 0 calc(1px + 0px) var(--ring)" },
    outlineStyle: { default: null, ":focus-visible": "none" },
    pointerEvents: { default: null, ":disabled": "none" },
    opacity: { default: null, ":disabled": "40%" },
  },
  roundedMd: {
    borderRadius: "var(--radius)",
    paddingInline: "0.5rem",
    paddingBlock: "0.375rem",
    textAlign: "left",
  },
  pb2: { paddingBottom: "0.5rem" },
  rounded: { borderRadius: "0.25rem", paddingInline: "0.625rem", paddingBlock: "0.25rem", textAlign: "left" },
  bgCard: { backgroundColor: "var(--card)", color: "var(--foreground)" },
  textForeground: { color: "var(--foreground)" },
  textMutedForeground: {
    color: {
      default: "var(--muted-foreground)",
      ":hover": { default: null, "@media (hover: hover)": "var(--foreground)" },
    },
  },
  canvas: {
    position: "absolute",
    transitionProperty: { default: "left, top, width, height", "@media (prefers-reduced-motion: reduce)": "none" },
    transitionTimingFunction: "var(--ease-pill)",
    transitionDuration: "var(--duration-pill)",
  },
  rounded2: { borderRadius: "0.25rem" },
})

export type TabsVariant = "underline" | "segmented" | "washed"
export type TabItem = {
  value: string
  label?: string
  badge?: string | number
  disabled?: boolean
}

/** What the panels share with their tabs: the selected value, the ids'
 * stem, and the panels that stand (a tab names a panel in `aria-controls`
 * only while it is there: tabs may switch content of their own). */
export type TabsContext = { active: Accessor<string>; idBase: string; hold: (value: string) => void }
export const TABS_CTX = createContext<TabsContext>()

export type DitherTabsProps = {
  /** Plain strings or { value, label, badge, disabled } items.
   * @docs (string | { value, label?, badge?, disabled? })[] */
  tabs: (string | TabItem)[]
  modelValue: string
  /** underline: moving dither strip · segmented: boxed chips · washed: dither fill. */
  variant?: TabsVariant
  orientation?: "horizontal" | "vertical"
  /** @default "blue" */
  color?: PixelColor
  seed?: number
  class?: string
  xstyle?: StyleProp
  onUpdateModelValue?: (value: string) => void
  /** Panels: put DitherTabPanel children here so they inherit the context.
   * @docs content */
  children?: JSX.Element
}

export default function DitherTabs(raw: DitherTabsProps) {
  const props = mergeProps({ variant: "underline" as TabsVariant, orientation: "horizontal" as const }, raw)

  const s = createMemo(() => (props.seed !== undefined ? kitFromSeed(props.seed) : null))
  const effColor = createMemo<PixelColor>(() => props.color ?? s()?.hue ?? "blue")
  const matrix = useDitherMatrix(() => props.seed)

  // An id the server and the browser agree on, where a counter would not.
  const idBase = `dk-tabs-${createUniqueId()}`
  const [panels, setPanels] = createSignal<ReadonlySet<string>>(new Set())
  const hold = (value: string) => {
    setPanels((had) => new Set(had).add(value))
    onCleanup(() =>
      setPanels((had) => {
        const left = new Set(had)
        left.delete(value)
        return left
      }),
    )
  }

  const items = createMemo<TabItem[]>(() => props.tabs.map((t) => (typeof t === "string" ? { value: t } : t)))
  const vertical = createMemo(() => props.orientation === "vertical")

  let list: HTMLDivElement | undefined
  let canvas: HTMLCanvasElement | undefined
  const tabRefs: HTMLButtonElement[] = []
  const [marker, setMarker] = createSignal({ left: 0, top: 0, width: 0, height: 0 })

  function measure() {
    if (props.variant === "segmented") return
    const i = items().findIndex((t) => t.value === props.modelValue)
    const btn = tabRefs[i]
    if (!btn || !canvas) return
    setMarker({ left: btn.offsetLeft, top: btn.offsetTop, width: btn.offsetWidth, height: btn.offsetHeight })
    if (props.variant === "washed") paintWash(canvas, btn.offsetWidth, btn.offsetHeight, effColor(), matrix())
    else paintUnderline(canvas, vertical() ? btn.offsetHeight : btn.offsetWidth, effColor(), vertical(), matrix())
  }

  function select(value: string) {
    props.onUpdateModelValue?.(value)
  }

  function onKeydown(e: KeyboardEvent) {
    const enabled = items()
      .map((t, i) => ({ t, i }))
      .filter(({ t }) => !t.disabled)
    const pos = enabled.findIndex(({ t }) => t.value === props.modelValue)
    const next = tabKeys(e.key, pos, enabled.length, vertical())
    if (next === null) return
    e.preventDefault()
    const target = enabled[next]
    select(target.t.value)
    queueMicrotask(() => tabRefs[target.i]?.focus())
  }

  const markerStyle = createMemo(() => {
    if (props.variant === "washed")
      return {
        left: `${marker().left}px`,
        top: `${marker().top}px`,
        width: `${marker().width}px`,
        height: `${marker().height}px`,
      }
    return vertical()
      ? { left: "0px", top: `${marker().top}px`, width: "2px", height: `${marker().height}px` }
      : // On the tab's own floor, not the container's: panels nest inside it.
        {
          left: `${marker().left}px`,
          top: `${marker().top + marker().height - 2}px`,
          width: `${marker().width}px`,
          height: "2px",
        }
  })

  let ro: ResizeObserver | null = null
  onMount(() => {
    requestAnimationFrame(() => {
      measure()
      if (typeof ResizeObserver !== "undefined") {
        ro = new ResizeObserver(measure)
        if (list) ro.observe(list)
      }
    })
    createEffect(
      on(
        () => [props.modelValue, props.tabs, effColor(), props.variant, props.orientation, matrix()],
        () => queueMicrotask(measure),
        { defer: true },
      ),
    )
  })
  onCleanup(() => ro?.disconnect())

  return (
    <TABS_CTX.Provider value={{ active: () => props.modelValue, idBase, hold }}>
      <div class={cn(styles.frame, vertical() ? styles.flex : null, props.xstyle, props.class)}>
        <div
          ref={(el) => (list = el)}
          role="tablist"
          aria-orientation={props.orientation}
          class={cn(
            vertical() ? styles.relative : styles.relative2,
            props.variant === "segmented"
              ? [styles.gap1, !vertical() && styles.itemsCenter]
              : props.variant === "underline"
                ? vertical()
                  ? styles.gap12
                  : styles.gap4
                : styles.gap13,
          )}
          onKeyDown={onKeydown}
        >
          <For each={items()}>
            {(t, i) => (
              <button
                id={`${idBase}-tab-${t.value}`}
                ref={(el) => (tabRefs[i()] = el)}
                type="button"
                role="tab"
                aria-selected={t.value === props.modelValue}
                aria-controls={panels().has(t.value) ? `${idBase}-panel-${t.value}` : undefined}
                tabIndex={t.value === props.modelValue ? 0 : -1}
                disabled={t.disabled}
                class={cn(
                  styles.button,
                  props.variant === "underline" ? (vertical() ? styles.roundedMd : styles.pb2) : styles.rounded,
                  t.value === props.modelValue
                    ? props.variant === "segmented"
                      ? styles.bgCard
                      : styles.textForeground
                    : styles.textMutedForeground,
                )}
                onClick={() => select(t.value)}
              >
                {/* The space the label keeps before its badge: a reader hears "Code 3". */}
                {t.label ?? t.value}{" "}
                <Show when={t.badge !== undefined}>
                  <span {...stylex.props(styles.text)}>{t.badge}</span>
                </Show>
              </button>
            )}
          </For>
          {/* The marker lives in the list, so a list that scrolls (more tabs
              than width) carries it with its tab and clips it at its edges. */}
          <Show when={props.variant !== "segmented"}>
            <canvas
              ref={(el) => (canvas = el)}
              aria-hidden="true"
              class={cn(styles.canvas, props.variant === "washed" && styles.rounded2)}
              style={{ ...markerStyle(), "image-rendering": "pixelated" }}
            />
          </Show>
        </div>
        {/* Panels: put DitherTabPanel children here so they inherit the context. */}
        {props.children}
      </div>
    </TABS_CTX.Provider>
  )
}
