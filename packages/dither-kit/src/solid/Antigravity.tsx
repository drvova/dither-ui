import { createEffect, createSignal, type JSX, mergeProps, onCleanup, onMount } from "solid-js"
import { MOTE_FPS, moteAt } from "../engine/effect-motion"
import { cn } from "../tailwind/lib"
import { createKitTime } from "./runtime/kit-time"

export type AntigravityProps = {
  /** @docs string (hex) */
  color?: string
  count?: number
  speed?: number
  class?: string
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
    <div ref={(el) => (wrap = el)} class={cn("relative overflow-hidden", props.class)}>
      {props.children}
      <canvas
        ref={(el) => (canvas = el)}
        class="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden="true"
      />
    </div>
  )
}
