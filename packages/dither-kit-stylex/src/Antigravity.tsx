// Generated from @dither-ui/kit/solid/Antigravity.tsx by packages/restyle/src/stylex-layer-solid.ts: edit that
// file, then npx rs test -u packages/dither-kit-stylex/tests/stylex-layer-solid.spec.ts
import { createEffect, createSignal, type JSX, mergeProps, onCleanup, onMount } from "solid-js"
import { MOTE_FPS, moteAt } from "@dither-ui/kit/engine/effect-motion.ts"
import { cn, type StyleProp } from "./lib"
import { createKitTime } from "@dither-ui/kit/solid/runtime/kit-time.ts"
import * as stylex from "@stylexjs/stylex"

const styles = stylex.create({
  canvas: { pointerEvents: "none", position: "absolute", inset: "0px", height: "100%", width: "100%" },
  frame: { position: "relative", overflow: "hidden" },
})

export type AntigravityProps = {
  /** @docs string (hex) */
  color?: string
  count?: number
  speed?: number
  class?: string
  xstyle?: StyleProp
  /** @docs content */
  children?: JSX.Element
}

export default function Antigravity(raw: AntigravityProps) {
  const props = mergeProps({ color: "#7CFF67", count: 40, speed: 1 }, raw)

  let wrap: HTMLDivElement | undefined
  let canvas: HTMLCanvasElement | undefined
  const [size, setSize] = createSignal({ w: 1, h: 1 }, { equals: (a, b) => a.w === b.w && a.h === b.h })
  const { time } = createKitTime(() => wrap)

  function paint(ms: number) {
    const c = canvas
    const { w, h } = size()
    if (c && c.width !== w) c.width = w
    if (c && c.height !== h) c.height = h
    const ctx = c?.getContext("2d")
    if (!ctx) return
    ctx.clearRect(0, 0, w, h)
    ctx.fillStyle = props.color
    const f = (ms * MOTE_FPS) / 1000
    for (let i = 0, n = Math.max(1, Math.round(props.count)); i < n; i++) {
      const m = moteAt(i, w, h, props.speed, f)
      ctx.globalAlpha = 0.3 + m.r * 0.2
      ctx.beginPath()
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.globalAlpha = 1
  }

  onMount(() => {
    const resize = () => {
      const r = wrap?.getBoundingClientRect()
      if (r) setSize({ w: Math.max(1, r.width), h: Math.max(1, r.height) })
    }
    resize()
    const ro = new ResizeObserver(resize)
    if (wrap) ro.observe(wrap)
    onCleanup(() => ro.disconnect())
    createEffect(() => paint(time()))
  })

  return (
    <div ref={(el) => (wrap = el)} class={cn(styles.frame, props.xstyle, props.class)}>
      {props.children}
      <canvas ref={(el) => (canvas = el)} {...stylex.props(styles.canvas)} aria-hidden="true" />
    </div>
  )
}
