<!-- A frame on the canvas: its label (dragged to move it), its surface, the
  agent's pick mark and, selected, its resize keys. 8-direction resize with
  shift-to-constrain (corner handles keep the aspect ratio). Widget frames
  allow smaller minimums than chart frames. A handle here is the key pressed
  (unseen, its reach in `Artboard.css`); the canvas's SVG layer draws it
  (`Overlay.svelte`), with the selection's outline. -->
<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { Artboard as ArtboardModel } from "@/entities/artboard"
  import {
    editor,
    placeFrames,
    selectArtboard,
    setFrameBox,
    setGuides,
  } from "@/entities/editor/model/store.svelte"
  import { handoff, togglePicked } from "@/features/agent/handoff.svelte"
  import { startDrag } from "@/features/artboard-transform/useDrag"
  import FrameRenderer from "@/widgets/frame-renderer/FrameRenderer.svelte"
  import { HANDLES, type ResizeDir } from "./handles"
  import "./Artboard.css"

  let { artboard }: { artboard: ArtboardModel } = $props()

  const additive = (e: PointerEvent) => e.metaKey || e.ctrlKey || e.shiftKey
  const interactive = (target: EventTarget | null) =>
    target instanceof Element &&
    !!target.closest(
      "button, a, input, textarea, select, [contenteditable], [role='button'], [role='link'], [data-canvas-interactive]",
    )

  const selected = $derived(editor.selectedIds.includes(artboard.id))
  /** Handed to the agent for its next message (`features/agent/handoff`). */
  const picked = $derived(handoff.picked.includes(artboard.id))
  /* While the agent's pick key is on, a press on the frame hands it over (or
   * takes it back) and nothing inside the frame sees the press or its click:
   * no select, no drag, no control. */
  function onPickDown(e: PointerEvent) {
    if (!handoff.picking || e.button !== 0) return
    e.preventDefault()
    e.stopPropagation()
    togglePicked(artboard.id)
  }
  function onPickClick(e: MouseEvent) {
    if (!handoff.picking) return
    e.preventDefault()
    e.stopPropagation()
  }
  // Live position/size readout while dragging or resizing.
  let interacting = $state(false)
  let stopDrag: (() => void) | undefined
  $effect(() => () => stopDrag?.())
  /** The pick is heard on the way down, before anything inside the frame. */
  function pickFirst(root: HTMLElement) {
    root.addEventListener("pointerdown", onPickDown, true)
    root.addEventListener("click", onPickClick, true)
    return () => {
      root.removeEventListener("pointerdown", onPickDown, true)
      root.removeEventListener("click", onPickClick, true)
    }
  }

  function onSurfaceDown(e: PointerEvent & { currentTarget: HTMLElement }) {
    // A press in an overlay a control opened elsewhere in the page is not on the frame.
    if (!e.currentTarget.contains(e.target as Node)) return
    e.stopPropagation()
    if (e.button !== 0) return
    if (additive(e)) return selectArtboard(artboard.id, true)
    if (!selected) selectArtboard(artboard.id)
    if (
      e.target instanceof Element &&
      e.target.closest("[data-artboard-surface]") === e.target &&
      !interactive(e.target)
    )
      onMoveDown(e)
  }
  /** Drag with edge/center snapping against the other artboards. Moves the
   * whole selection; guides render in the canvas while a snap is active. */
  function onMoveDown(e: PointerEvent) {
    if (e.button !== 0) return
    if (!selected) selectArtboard(artboard.id, additive(e))
    if (artboard.locked) return
    const moving = editor.artboards.filter((a) => editor.selectedIds.includes(a.id) && !a.locked)
    const others = editor.artboards.filter((a) => !editor.selectedIds.includes(a.id) && !a.hidden)
    const starts = new Map(moving.map((a) => [a.id, { x: a.x, y: a.y }]))
    const meStart = { x: artboard.x, y: artboard.y }
    const { w, h } = artboard
    let accX = 0
    let accY = 0
    interacting = true
    stopDrag?.()
    stopDrag = startDrag(
      e,
      (dx, dy) => {
        accX += dx
        accY += dy
        const threshold = 6 / (editor.viewport.zoom || 1)
        const rawX = meStart.x + accX
        const rawY = meStart.y + accY
        let sx = 0
        let sy = 0
        let gv: number | null = null
        let gh: number | null = null
        let bestX = threshold
        let bestY = threshold
        for (const o of others) {
          for (const ox of [o.x, o.x + o.w / 2, o.x + o.w]) {
            for (const mx of [rawX, rawX + w / 2, rawX + w]) {
              const d = ox - mx
              if (Math.abs(d) < bestX) {
                bestX = Math.abs(d)
                sx = d
                gv = ox
              }
            }
          }
          for (const oy of [o.y, o.y + o.h / 2, o.y + o.h]) {
            for (const my of [rawY, rawY + h / 2, rawY + h]) {
              const d = oy - my
              if (Math.abs(d) < bestY) {
                bestY = Math.abs(d)
                sy = d
                gh = oy
              }
            }
          }
        }
        placeFrames(new Map([...starts].map(([id, s]) => [id, { x: s.x + accX + sx, y: s.y + accY + sy }])))
        setGuides(gv, gh)
      },
      () => {
        setGuides(null, null)
        interacting = false
        stopDrag = undefined
      },
    )
  }

  function onResizeDown(dir: ResizeDir, e: PointerEvent) {
    e.stopPropagation()
    if (!selected) selectArtboard(artboard.id)
    const a = artboard
    if (a.locked) return
    const start = { x: a.x, y: a.y, w: a.w, h: a.h }
    const ratio = start.w / start.h
    const minW = a.widget ? 100 : 260
    const minH = a.widget ? 60 : 200
    let ax = 0
    let ay = 0
    interacting = true
    stopDrag?.()
    stopDrag = startDrag(
      e,
      (dx, dy, ev) => {
        ax += dx
        ay += dy
        let w = start.w
        let h = start.h
        if (dir.includes("e")) w = start.w + ax
        if (dir.includes("w")) w = start.w - ax
        if (dir.includes("s")) h = start.h + ay
        if (dir.includes("n")) h = start.h - ay
        // Shift on a corner: constrain to the starting aspect ratio, following
        // whichever axis moved further.
        if (ev.shiftKey && dir.length === 2) {
          if (Math.abs(ax) * start.h > Math.abs(ay) * start.w) h = w / ratio
          else w = h * ratio
        }
        w = Math.max(minW, Math.round(w))
        h = Math.max(minH, Math.round(h))
        // Anchor the opposite edge: n/w drags move the origin by the size change.
        setFrameBox(a.id, {
          x: dir.includes("w") ? start.x + (start.w - w) : start.x,
          y: dir.includes("n") ? start.y + (start.h - h) : start.y,
          w,
          h,
        })
      },
      () => {
        interacting = false
        stopDrag = undefined
      },
    )
  }
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
  {@attach pickFirst}
  class="artboard-scope absolute"
  data-artboard-id={artboard.id}
  style:left="{artboard.x}px"
  style:top="{artboard.y}px"
  style:width="{artboard.w}px"
  style:height="{artboard.h}px"
  onpointerdown={onSurfaceDown}
>
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div
    class={cn(
      "absolute -top-6 left-0 z-20 flex max-w-full select-none items-center gap-1.5 truncate text-[11px]",
      selected ? "text-foreground" : "text-muted-foreground",
      artboard.locked ? "cursor-default" : "cursor-move",
    )}
    onpointerdown={(e) => {
      e.stopPropagation()
      onMoveDown(e)
    }}
  >
    {#if artboard.locked}<svg
        viewBox="0 0 24 24"
        class="size-3 shrink-0"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
      >
        <rect x="5" y="11" width="14" height="10" rx="2" />
        <path d="M8 11V7a4 4 0 0 1 8 0v4" />
      </svg>{/if}
    <span class="truncate">{artboard.name}</span>
    <span class="flex gap-2 tabular-nums text-muted-foreground"
      >{#if interacting}<span>{Math.round(artboard.x)}, {Math.round(artboard.y)}</span>{/if}<span
        >{artboard.w}×{artboard.h}</span
      ></span
    >
  </div>

  <div data-artboard-surface class="h-full w-full rounded-lg border border-border bg-card/60 p-3 font-sans">
    <FrameRenderer {artboard} canvas />
  </div>

  {#if picked}<div class="picked" aria-hidden="true"></div>{/if}{#if selected && !artboard.locked && !handoff.picking}{#each HANDLES as hd (hd.dir)}<!-- svelte-ignore a11y_no_static_element_interactions --><div
        data-handle={hd.dir}
        class={cn("handle absolute z-10 size-3", hd.class)}
        onpointerdown={(e) => onResizeDown(hd.dir, e)}
      ></div>{/each}{/if}
</div>
