// Generated from @dither-ui/kit/solid/DitherSeparator.tsx by packages/restyle/src/stylex-layer-solid.ts: edit that
// file, then npx rs test -u packages/dither-kit-stylex/tests/stylex-layer-solid.spec.ts
import { createEffect, mergeProps, on, onCleanup, onMount } from "solid-js"
import { cn, type StyleProp } from "./lib"
import { paintSeparator } from "@dither-ui/kit/engine/surface-paint.ts"
import * as stylex from "@stylexjs/stylex"

const styles = stylex.create({
  canvas: { position: "absolute", inset: "0px", height: "100%", width: "100%" },
  frame: { position: "relative" },
  hFull: { height: "100%", width: "2px" },
  h2px: { height: "2px", width: "100%" },
})

export type SeparatorOrientation = "horizontal" | "vertical"

const CELL = 2
export type DitherSeparatorProps = {
  orientation?: SeparatorOrientation
  class?: string
  xstyle?: StyleProp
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
      class={cn(styles.frame, props.orientation === "vertical" ? styles.hFull : styles.h2px, props.xstyle, props.class)}
    >
      <canvas
        ref={(el) => (canvas = el)}
        aria-hidden="true"
        {...stylex.props(styles.canvas)}
        style={{ "image-rendering": "pixelated" }}
      />
    </div>
  )
}
