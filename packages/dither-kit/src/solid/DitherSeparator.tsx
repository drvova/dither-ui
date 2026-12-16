import { createEffect, mergeProps, on, onCleanup, onMount } from "solid-js"
import { cn } from "../tailwind/lib"
import { paintSeparator } from "../engine/surface-paint"

export type SeparatorOrientation = "horizontal" | "vertical"

const CELL = 2
export type DitherSeparatorProps = {
  orientation?: SeparatorOrientation
  class?: string
}

export default function DitherSeparator(raw: DitherSeparatorProps) {
  const props = mergeProps({ orientation: "horizontal" as SeparatorOrientation }, raw)

  let wrap: HTMLDivElement | undefined
  let canvas: HTMLCanvasElement | undefined

  let ro: ResizeObserver | null = null

  function paint() {
    const ctx = canvas?.getContext("2d", { willReadFrequently: true })
    if (!wrap || !canvas || !ctx) return
    const box = wrap.getBoundingClientRect()
    const vertical = props.orientation === "vertical"
    const cells = Math.max(4, Math.round((vertical ? box.height : box.width) / CELL))
    canvas.width = vertical ? 1 : cells
    canvas.height = vertical ? cells : 1
    paintSeparator(ctx, cells, vertical)
  }

  onMount(() => {
    requestAnimationFrame(() => {
      paint()
      if (typeof ResizeObserver !== "undefined") {
        ro = new ResizeObserver(paint)
        if (wrap) ro.observe(wrap)
      }
    })
    createEffect(on(() => props.orientation, paint, { defer: true }))
  })
  onCleanup(() => ro?.disconnect())

  return (
    <div
      ref={(el) => (wrap = el)}
      role="separator"
      aria-orientation={props.orientation}
      class={cn("relative", props.orientation === "vertical" ? "h-full w-[2px]" : "h-[2px] w-full", props.class)}
    >
      <canvas
        ref={(el) => (canvas = el)}
        aria-hidden="true"
        class="absolute inset-0 h-full w-full"
        style={{ "image-rendering": "pixelated" }}
      />
    </div>
  )
}
