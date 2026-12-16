<!-- A panel that slides in from an edge over a backdrop, in a portal: a
  modal one holds focus like the kit's dialogs, Escape and the backdrop
  close it, a swipe let go dismisses it (or, on a bottom sheet with snap
  points, settles it on the nearest), and a drawer opened inside it pushes
  it back while it is open. -->
<script lang="ts">
  import { untrack } from "svelte"
  import type { Attachment } from "svelte/attachments"
  import { drawerAxis, drawerPanelStyle, drawerRelease } from "@dither-ui/kit/engine/drawer.ts"
  import type { VelocitySample } from "@dither-ui/kit/engine/gesture.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import FocusScope from "../primitives/FocusScope.svelte"
  import Portal from "../primitives/Portal.svelte"
  import Presence from "../runtime/Presence.svelte"
  import { styleOf } from "../runtime/style"
  import { provideDrawerChannel, useDrawerChannel } from "./drawer"
  import type { DitherDrawerProps } from "./props"
  import "@dither-ui/kit/engine/DitherDrawer.css"

  let {
    open,
    side = "right",
    title,
    swipe = true,
    snapPoints,
    snapPoint,
    modal = true,
    dismissible = true,
    onClose,
    onUpdateSnapPoint,
    children: content,
  }: DitherDrawerProps = $props()

  let panelRef: HTMLDivElement | undefined

  // --- nesting: push this drawer back while a child drawer is open ----------
  const parent = useDrawerChannel()
  let childOpen = $state(0)
  provideDrawerChannel({ notify: (d) => (childOpen += d) })
  let wasOpen: boolean | undefined
  $effect(() => {
    const v = open
    untrack(() => {
      if (parent && v !== !!wasOpen) parent.notify(v ? 1 : -1)
      wasOpen = v
    })
  })
  $effect(() => () => {
    if (parent && untrack(() => open)) parent.notify(-1)
  })

  // --- snap points (bottom sheets) -------------------------------------------
  const hasSnaps = $derived(side === "bottom" && !!snapPoints && snapPoints.length > 0)
  let internalSnap = $state<number | null>(null)
  const activeSnap = $derived(snapPoint ?? internalSnap ?? snapPoints?.[0] ?? 1)
  // svelte-ignore state_referenced_locally
  let lastOpen = open
  $effect(() => {
    const v = open
    if (v === lastOpen) return
    lastOpen = v
    if (v) internalSnap = untrack(() => snapPoint ?? snapPoints?.[0] ?? null)
  })

  function setSnap(s: number) {
    internalSnap = s
    onUpdateSnapPoint?.(s)
  }

  // --- swipe: read as it is let go, momentum projected ---------------------
  let swiping = false
  let start = 0
  let samples: VelocitySample[] = []

  const pos = (e: PointerEvent) => (drawerAxis(side) === "y" ? e.clientY : e.clientX)

  function onDown(e: PointerEvent) {
    if (!swipe || childOpen > 0) return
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
    const size = panel ? (drawerAxis(side) === "y" ? panel.offsetHeight : panel.offsetWidth) : 320
    const end = drawerRelease({
      side,
      start,
      end: pos(e),
      samples,
      size,
      snaps: hasSnaps ? snapPoints! : null,
      snap: activeSnap,
    })
    if (end === "close") onClose?.()
    else if (end !== "stay") setSnap(end.snap)
  }
  function onKeyDown(e: KeyboardEvent) {
    if (e.key !== "Escape" && e.key !== "Esc") return
    e.stopPropagation()
    onClose?.()
  }

  const panelStyle = $derived(
    styleOf(drawerPanelStyle({ side, pushed: childOpen > 0, snaps: hasSnaps ? snapPoints! : null, snap: activeSnap })),
  )

  /** The panel hears its keys and pointers on itself, never through
   * delegation, which would carry an event out of a portal: a nested
   * drawer's Escape or drag must stay its own. */
  const bindPanel: Attachment<HTMLDivElement> = (el) => {
    panelRef = el
    el.addEventListener("keydown", onKeyDown)
    el.addEventListener("pointerdown", onDown)
    el.addEventListener("pointermove", onMove)
    el.addEventListener("pointerup", onUp)
    el.addEventListener("pointercancel", onUp)
    return () => {
      el.removeEventListener("keydown", onKeyDown)
      el.removeEventListener("pointerdown", onDown)
      el.removeEventListener("pointermove", onMove)
      el.removeEventListener("pointerup", onUp)
      el.removeEventListener("pointercancel", onUp)
      if (panelRef === el) panelRef = undefined
    }
  }
</script>

<Portal
  ><Presence when={open && modal} name="dk-fade"
    >{#snippet children(attach)}<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions --><div
        {@attach attach}
        aria-hidden="true"
        class="fixed inset-0 z-50 bg-black/60"
        onclick={() => dismissible && onClose?.()}
      ></div>{/snippet}</Presence
  ><Presence when={open} name={side === "bottom" ? "dk-slide-b" : side === "right" ? "dk-slide-r" : "dk-slide-l"}
    >{#snippet children(attach)}<div
        {@attach attach}
        {@attach bindPanel}
        role="dialog"
        aria-modal={modal ? "true" : undefined}
        aria-label={title}
        class={cn(
          "fixed z-50 flex flex-col border-border bg-card p-4 font-mono",
          side === "bottom" ? "inset-x-0 bottom-0 rounded-t-xl border-t" : "inset-y-0 w-80 max-w-[85vw]",
          side === "bottom" && !hasSnaps ? "max-h-[85dvh]" : "",
          side === "right" ? "right-0 border-l" : side === "left" ? "left-0 border-r" : "",
          "transition-[transform,filter] duration-200 motion-reduce:transition-none",
          swipe && side !== "bottom" ? "touch-pan-y" : "",
        )}
        style={panelStyle}
      >{#if side === "bottom"}<div
            aria-hidden="true"
            class="mx-auto mb-3 h-1 w-10 shrink-0 touch-none rounded-full bg-border"
          ></div>{/if}<!-- A modal drawer holds focus like the kit's dialogs: in on open (the
          close key first), Tab cycling inside, back to its opener on close. --><FocusScope
          autofocus={modal}
          trapped={modal}
          restoreFocus={modal}
          class="flex min-h-0 flex-1 flex-col outline-none"
          ><div class="flex touch-none items-center justify-between gap-2 pb-3"
            ><span class="text-sm font-medium">{title}</span><button
              type="button"
              class="flex size-7 items-center justify-center rounded-md border border-border text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none"
              aria-label="Close"
              onclick={() => onClose?.()}>×</button
            ></div
          ><div class="min-h-0 flex-1 overflow-y-auto" data-no-swipe={side === "bottom" ? true : undefined}
            >{@render content?.()}</div
          ></FocusScope
        ></div
      >{/snippet}</Presence
  ></Portal
>
