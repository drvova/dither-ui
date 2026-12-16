import { createEffect, createSignal, type JSX, mergeProps, on } from "solid-js"
import { wheelZoom } from "../engine/gesture"
import { cn } from "../tailwind/lib"

export type DitherInfiniteCanvasProps = {
  /** Zoom (with `onUpdateZoom`, a model).
   * @docs number (with onUpdateZoom) */
  zoom?: number
  onUpdateZoom?: (zoom: number) => void
  /** @docs number (clamp range) */
  minZoom?: number
  /** @docs number (clamp range) */
  maxZoom?: number
  pattern?: "dots" | "grid" | "plain"
  /** Pattern pitch at zoom 1, CSS px.
   * @docs number (pattern pitch at zoom 1, px) */
  cell?: number
  /** @docs string (aria-label for the surface) */
  label?: string
  class?: string
  /** @docs content */
  children?: JSX.Element
}

/** Pannable, zoomable work surface — drag to pan, wheel to zoom toward the
 * cursor, the dotted field rides the same transform so space feels real.
 * Content lives in the children at world coordinates. */
export default function DitherInfiniteCanvas(raw: DitherInfiniteCanvasProps) {
  const props = mergeProps(
    { zoom: 1, minZoom: 0.25, maxZoom: 3, pattern: "dots" as const, cell: 16, label: "Infinite canvas" },
    raw,
  )

  let el: HTMLDivElement | undefined
  const [tx, setTx] = createSignal(0)
  const [ty, setTy] = createSignal(0)
  const [z, setZ] = createSignal(props.zoom)
  createEffect(
    on(
      () => props.zoom,
      (v) => setZ(Math.min(props.maxZoom, Math.max(props.minZoom, v))),
      { defer: true },
    ),
  )

  let pointerId = -1
  let lastX = 0
  let lastY = 0
  const [panning, setPanning] = createSignal(false)

  function down(e: PointerEvent) {
    if (e.button !== 0) return
    setPanning(true)
    pointerId = e.pointerId
    lastX = e.clientX
    lastY = e.clientY
    el?.setPointerCapture(e.pointerId)
  }
  function move(e: PointerEvent) {
    if (!panning() || e.pointerId !== pointerId) return
    setTx(tx() + e.clientX - lastX)
    setTy(ty() + e.clientY - lastY)
    lastX = e.clientX
    lastY = e.clientY
  }
  function up(e: PointerEvent) {
    if (e.pointerId === pointerId) setPanning(false)
  }
  /** Wheel zoom anchored to the cursor: the world point under it stays put. */
  function wheel(e: WheelEvent) {
    e.preventDefault()
    const r = el?.getBoundingClientRect()
    if (!r) return
    const next = wheelZoom(
      { x: tx(), y: ty(), zoom: z() },
      e.clientX - r.left,
      e.clientY - r.top,
      e.deltaY,
      props.minZoom,
      props.maxZoom,
    )
    setTx(next.x)
    setTy(next.y)
    setZ(next.zoom)
    props.onUpdateZoom?.(next.zoom)
  }

  const layer = (zoomed: number): JSX.CSSProperties => {
    const c = `${props.cell * zoomed}px ${props.cell * zoomed}px`
    if (props.pattern === "dots")
      return { "background-image": "radial-gradient(var(--border) 1px, transparent 1px)", "background-size": c }
    if (props.pattern === "grid")
      return {
        "background-image":
          "linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px)",
        "background-size": c,
      }
    return {}
  }

  return (
    <div
      ref={(node) => (el = node)}
      role="group"
      aria-label={props.label}
      class={cn(
        "relative touch-none overflow-hidden bg-background/40 select-none",
        panning() ? "cursor-grabbing" : "cursor-grab",
        props.class,
      )}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      on:wheel={wheel}
    >
      <div
        aria-hidden="true"
        class="pointer-events-none absolute inset-0 opacity-40"
        style={{ ...layer(z()), "background-position": `${tx()}px ${ty()}px` }}
      />
      <div
        class="absolute top-0 left-0 origin-top-left"
        style={{ transform: `translate(${tx()}px, ${ty()}px) scale(${z()})` }}
      >
        {props.children}
      </div>
    </div>
  )
}
