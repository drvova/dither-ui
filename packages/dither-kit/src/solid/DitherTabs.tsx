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
import { kitFromSeed } from "../engine/dither-paint"
import { type PixelColor } from "../engine/pixel"
import { cn } from "../tailwind/lib"
import { useDitherMatrix } from "./runtime/screen"
import { paintUnderline, paintWash } from "../engine/surface-paint"
import { tabKeys } from "../engine/keys"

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
      <div class={cn("relative", vertical() ? "flex gap-4" : "", props.class)}>
        <div
          ref={(el) => (list = el)}
          role="tablist"
          aria-orientation={props.orientation}
          class={cn(
            vertical() ? "relative flex flex-col" : "relative flex",
            props.variant === "segmented"
              ? ["gap-1 rounded-md border border-border/60 p-1", !vertical() && "items-center"]
              : props.variant === "underline"
                ? vertical()
                  ? "gap-1 pl-3"
                  : "gap-4"
                : "gap-1",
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
                  "relative z-10 flex items-center gap-1.5 text-[12px] transition-colors focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none disabled:pointer-events-none disabled:opacity-40",
                  props.variant === "underline"
                    ? vertical()
                      ? "rounded-md px-2 py-1.5 text-left"
                      : "pb-2"
                    : "rounded px-2.5 py-1 text-left",
                  t.value === props.modelValue
                    ? props.variant === "segmented"
                      ? "bg-card text-foreground"
                      : "text-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
                onClick={() => select(t.value)}
              >
                {/* The space the label keeps before its badge: a reader hears "Code 3". */}
                {t.label ?? t.value}{" "}
                <Show when={t.badge !== undefined}>
                  <span class="rounded border border-border/60 px-1 text-[10px] text-muted-foreground tabular-nums">
                    {t.badge}
                  </span>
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
              class={cn(
                "absolute transition-[left,top,width,height] ease-[var(--ease-pill)] duration-[var(--duration-pill)] motion-reduce:transition-none",
                props.variant === "washed" && "rounded",
              )}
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
