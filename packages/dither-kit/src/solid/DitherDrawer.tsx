import {
  createContext,
  createEffect,
  createMemo,
  createSignal,
  type JSX,
  mergeProps,
  on,
  onCleanup,
  Show,
  useContext,
} from "solid-js"
import { Portal } from "solid-js/web"
import type { VelocitySample } from "../engine/gesture"
import { drawerAxis, drawerPanelStyle, drawerRelease, type DrawerSide } from "../engine/drawer"
import { cn } from "../tailwind/lib"
import FocusScope from "./FocusScope"
import { Presence } from "./runtime/presence"
import "../engine/DitherDrawer.css"

export type { DrawerSide }

/** Nested-drawer channel: a child drawer tells its parent (or an app-level
 * DitherDrawerIndent) to push back while it is open. */
export type DrawerChannel = { notify: (delta: number) => void }
export const DRAWER_CHANNEL = createContext<DrawerChannel>()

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
  children?: JSX.Element
}

export default function DitherDrawer(raw: DitherDrawerProps) {
  const props = mergeProps({ side: "right" as DrawerSide, swipe: true, modal: true, dismissible: true }, raw)

  let panelRef: HTMLDivElement | undefined

  // --- nesting: push this drawer back while a child drawer is open ------------
  const parent = useContext(DRAWER_CHANNEL) ?? null
  const [childOpen, setChildOpen] = createSignal(0)
  const channel: DrawerChannel = { notify: (d) => setChildOpen((n) => n + d) }
  createEffect(
    on(
      () => props.open,
      (v, old) => {
        if (parent && v !== !!old) parent.notify(v ? 1 : -1)
      },
    ),
  )
  onCleanup(() => {
    if (parent && props.open) parent.notify(-1)
  })

  // --- snap points (bottom sheets) ---------------------------------------------
  const hasSnaps = createMemo(() => props.side === "bottom" && !!props.snapPoints && props.snapPoints.length > 0)
  const [internalSnap, setInternalSnap] = createSignal<number | null>(null)
  const activeSnap = createMemo(() => props.snapPoint ?? internalSnap() ?? props.snapPoints?.[0] ?? 1)
  createEffect(
    on(
      () => props.open,
      (v) => {
        if (v) setInternalSnap(props.snapPoint ?? props.snapPoints?.[0] ?? null)
      },
      { defer: true },
    ),
  )
  function setSnap(s: number) {
    setInternalSnap(s)
    props.onUpdateSnapPoint?.(s)
  }

  // --- swipe: read as it is let go, momentum projected -----------------------
  let swiping = false
  let start = 0
  let samples: VelocitySample[] = []

  const pos = (e: PointerEvent) => (drawerAxis(props.side) === "y" ? e.clientY : e.clientX)

  function onDown(e: PointerEvent) {
    if (!props.swipe || childOpen() > 0) return
    const t = e.target as HTMLElement
    if (t.closest("button, a, input, textarea, select, [data-no-swipe]")) return
    const panel = panelRef
    if (!panel) return
    swiping = true
    start = pos(e)
    samples = [{ t: e.timeStamp, p: pos(e) }]
    panel.setPointerCapture(e.pointerId)
  }
  function onMove(e: PointerEvent) {
    if (!swiping) return
    samples.push({ t: e.timeStamp, p: pos(e) })
    if (samples.length > 6) samples.shift()
  }
  function onUp(e: PointerEvent) {
    if (!swiping) return
    swiping = false
    const panel = panelRef
    const size = panel ? (drawerAxis(props.side) === "y" ? panel.offsetHeight : panel.offsetWidth) : 320
    const end = drawerRelease({
      side: props.side,
      start,
      end: pos(e),
      samples,
      size,
      snaps: hasSnaps() ? props.snapPoints! : null,
      snap: activeSnap(),
    })
    if (end === "close") props.onClose?.()
    else if (end !== "stay") setSnap(end.snap)
  }
  function onKeyDown(e: KeyboardEvent) {
    if (e.key !== "Escape" && e.key !== "Esc") return
    e.stopPropagation()
    props.onClose?.()
  }

  const panelStyle = createMemo<JSX.CSSProperties>(() =>
    drawerPanelStyle({
      side: props.side,
      pushed: childOpen() > 0,
      snaps: hasSnaps() ? props.snapPoints! : null,
      snap: activeSnap(),
    }),
  )

  /** The panel hears its keys and pointers on itself, never through Solid's
   * delegation, which carries an event out of a portal into the tree that
   * opened it: a nested drawer's Escape or drag must stay its own. */
  function bindPanel(el: HTMLDivElement) {
    panelRef = el
    el.addEventListener("keydown", onKeyDown)
    el.addEventListener("pointerdown", onDown)
    el.addEventListener("pointermove", onMove)
    el.addEventListener("pointerup", onUp)
    el.addEventListener("pointercancel", onUp)
  }

  return (
    <Portal>
      <Presence when={props.open && props.modal} name="dk-fade">
        <div
          aria-hidden="true"
          class="fixed inset-0 z-50 bg-black/60"
          onClick={() => props.dismissible && props.onClose?.()}
        />
      </Presence>
      <Presence
        when={props.open}
        name={props.side === "bottom" ? "dk-slide-b" : props.side === "right" ? "dk-slide-r" : "dk-slide-l"}
      >
        <div
          ref={bindPanel}
          role="dialog"
          aria-modal={props.modal ? "true" : undefined}
          aria-label={props.title}
          class={cn(
            "fixed z-50 flex flex-col border-border bg-card p-4 font-mono",
            props.side === "bottom" ? "inset-x-0 bottom-0 rounded-t-xl border-t" : "inset-y-0 w-80 max-w-[85vw]",
            props.side === "bottom" && !hasSnaps() ? "max-h-[85dvh]" : "",
            props.side === "right" ? "right-0 border-l" : props.side === "left" ? "left-0 border-r" : "",
            "transition-[transform,filter] duration-200 motion-reduce:transition-none",
            props.swipe && props.side !== "bottom" ? "touch-pan-y" : "",
          )}
          style={panelStyle()}
        >
          <Show when={props.side === "bottom"}>
            <div aria-hidden="true" class="mx-auto mb-3 h-1 w-10 shrink-0 touch-none rounded-full bg-border" />
          </Show>
          {/* A modal drawer holds focus like the kit's dialogs: in on open (the
              close key first), Tab cycling inside, back to its opener on close. */}
          <FocusScope
            autofocus={props.modal}
            trapped={props.modal}
            restoreFocus={props.modal}
            class="flex min-h-0 flex-1 flex-col outline-none"
          >
            <div class="flex touch-none items-center justify-between gap-2 pb-3">
              <span class="text-sm font-medium">{props.title}</span>
              <button
                type="button"
                class="flex size-7 items-center justify-center rounded-md border border-border text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none"
                aria-label="Close"
                onClick={() => props.onClose?.()}
              >
                ×
              </button>
            </div>
            <div class="min-h-0 flex-1 overflow-y-auto" data-no-swipe={props.side === "bottom" ? true : undefined}>
              <DRAWER_CHANNEL.Provider value={channel}>{props.children}</DRAWER_CHANNEL.Provider>
            </div>
          </FocusScope>
        </div>
      </Presence>
    </Portal>
  )
}
