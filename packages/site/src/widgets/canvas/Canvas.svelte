<!-- The Studio's canvas: the frames on a pannable, zoomable world, the
  overlay of the selection, the empty state, the selection's ask and the
  agent's pick bar. Space-drag, a middle drag or one finger pans; a plain
  drag on empty canvas draws a marquee. -->
<script lang="ts">
  import { DitherIcon } from "@dither-ui/kit"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import { onMount } from "svelte"
  import { addArtboard, deselect, editor, selectMany } from "@/entities/editor/model/store.svelte"
  import { handoff } from "@/features/agent/handoff.svelte"
  import { useShortcuts } from "@/features/keyboard/useShortcuts.svelte"
  import { usePanZoom } from "@/features/pan-zoom/usePanZoom"
  import { followPointer } from "@/shared/lib/follow"
  import { isTyping } from "@/shared/lib/keys"
  import Artboard from "./Artboard.svelte"
  import type { CanvasApi, Marquee } from "./handles"
  import Overlay from "./Overlay.svelte"
  import SelectionAsk from "./SelectionAsk.svelte"
  import "./Canvas.css"

  let { ref }: { ref?: (api: CanvasApi) => void } = $props()

  let host: HTMLDivElement | undefined = $state()
  // The layer the frames stand in (what the workbench inspects).
  let world: HTMLDivElement | undefined = $state()
  const { onWheel, startPan, onTouchDown } = usePanZoom(() => host)
  useShortcuts()
  const visible = $derived(editor.artboards.filter((a) => !a.hidden))

  // Space-to-pan (Figma convention): plain drag on empty canvas = marquee.
  let spaceHeld = $state(false)
  function onKeyDown(e: KeyboardEvent) {
    if (e.key === " " && !isTyping(e.target)) spaceHeld = true
    // Picking for the agent ends on Esc (the agent panel ends it from its own field).
    if (e.key === "Escape" && handoff.picking && !isTyping(e.target)) handoff.picking = false
  }
  function onKeyUp(e: KeyboardEvent) {
    if (e.key === " ") spaceHeld = false
  }

  /* A pointer down on the canvas (a drag, a resize, a marquee) puts the
   * selection's ask away until it is up again; a press on the ask itself
   * does not. */
  let held = $state(false)
  function onDownCapture(e: PointerEvent) {
    onTouchDown(e)
    if (!(e.target instanceof Element && e.target.closest(".ask"))) held = true
  }
  const release = () => (held = false)
  const noGesture = (e: Event) => e.preventDefault()

  onMount(() => {
    window.addEventListener("keydown", onKeyDown)
    window.addEventListener("keyup", onKeyUp)
    window.addEventListener("pointerup", release)
    window.addEventListener("pointercancel", release)
    // Heard on the way down, before any frame's own press.
    host?.addEventListener("pointerdown", onDownCapture, true)
    // Safari's own pinch gesture is not the page's to zoom.
    host?.addEventListener("gesturestart", noGesture)
    // Measured as the canvas mounts, then kept as it resizes.
    const rect = host?.getBoundingClientRect()
    if (rect?.width) editor.stage = { w: rect.width, h: rect.height }
    let sized: ResizeObserver | undefined
    if (host && typeof ResizeObserver !== "undefined") {
      sized = new ResizeObserver(([e]) => {
        editor.stage = { w: e.contentRect.width, h: e.contentRect.height }
      })
      sized.observe(host)
    }
    if (host && world) ref?.({ host, world })
    return () => {
      window.removeEventListener("keydown", onKeyDown)
      window.removeEventListener("keyup", onKeyUp)
      window.removeEventListener("pointerup", release)
      window.removeEventListener("pointercancel", release)
      host?.removeEventListener("pointerdown", onDownCapture, true)
      host?.removeEventListener("gesturestart", noGesture)
      sized?.disconnect()
    }
  })

  // Marquee selection on empty-canvas drag; a finger on empty canvas pans
  // instead (a touch screen has no Space or middle button).
  let marquee = $state<Marquee | null>(null)
  function onCanvasDown(e: PointerEvent) {
    if (e.target !== e.currentTarget) return
    if (e.button === 1 || spaceHeld || e.pointerType === "touch") return startPan(e)
    if (e.button !== 0) return
    const rect = host?.getBoundingClientRect()
    if (!rect) return
    const sx = e.clientX - rect.left
    const sy = e.clientY - rect.top
    marquee = { x1: sx, y1: sy, x2: sx, y2: sy }
    const move = (ev: PointerEvent) => {
      const x2 = ev.clientX - rect.left
      const y2 = ev.clientY - rect.top
      marquee = { x1: sx, y1: sy, x2, y2 }
      const v = editor.viewport
      const wx1 = (Math.min(sx, x2) - v.x) / v.zoom
      const wy1 = (Math.min(sy, y2) - v.y) / v.zoom
      const wx2 = (Math.max(sx, x2) - v.x) / v.zoom
      const wy2 = (Math.max(sy, y2) - v.y) / v.zoom
      const hit = editor.artboards.filter(
        (a) => !a.hidden && !a.locked && a.x < wx2 && a.x + a.w > wx1 && a.y < wy2 && a.y + a.h > wy1,
      )
      selectMany(hit.map((a) => a.id))
    }
    followPointer(e, move, (ev, cancelled) => {
      // A plain click on empty canvas deselects.
      if (ev && !cancelled && Math.hypot(ev.clientX - rect.left - sx, ev.clientY - rect.top - sy) < 3) deselect()
      marquee = null
    })
  }
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
  bind:this={host}
  class={cn(
    "canvas-scope dk-canvas relative h-full w-full touch-none overflow-hidden",
    spaceHeld ? "cursor-grab" : "",
    handoff.picking ? "is-picking" : "",
  )}
  onwheel={onWheel}
  onpointerdown={onCanvasDown}
>
  <div
    bind:this={world}
    class="absolute left-0 top-0 origin-top-left"
    style:transform="translate({editor.viewport.x}px, {editor.viewport.y}px) scale({editor.viewport.zoom})"
    style:--zoom={String(editor.viewport.zoom)}
  >
    {#each visible as a (a.id)}<Artboard artboard={a} />{/each}
  </div>

  <!-- The selection, its handles, the snap guides and the marquee, drawn -->
  <Overlay {marquee} />

  <!-- Empty state -->
  {#if editor.artboards.length === 0}<div
      class="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-3 text-center"
    >
      <p class="text-sm text-muted-foreground">No artboards yet.</p>
      <button
        type="button"
        class="key-chrome pointer-events-auto flex h-8 items-center gap-2 px-4 text-[12px] font-medium"
        onclick={() => addArtboard("area")}
      >
        <DitherIcon name="Plus" size={14} strokeWidth={1.5} />
        Add an artboard
      </button>
    </div>{/if}

  <SelectionAsk {held} />

  <!-- Picking frames for the agent -->
  {#if handoff.picking}<div class="pick-bar capsule" role="status">
      <DitherIcon name="Crosshair" size={13} strokeWidth={1.5} />
      <span
        >Click frames to hand them to the agent{#if handoff.picked.length}, {handoff.picked.length} picked{/if}</span
      >
      <button type="button" class="pick-done" onclick={() => (handoff.picking = false)}>Done<kbd>esc</kbd></button>
    </div>{/if}
</div>
