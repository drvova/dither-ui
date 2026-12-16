import { createMemo, Index, type JSX, mergeProps } from "solid-js"
import { dissolveDelays } from "../engine/effect-motion"
import { cn } from "../tailwind/lib"
import "../engine/PixelTransition.css"

export type PixelTransitionProps = {
  rows?: number
  cols?: number
  /** @docs string (hex) */
  color?: string
  class?: string
  /** @docs content */
  children?: JSX.Element
}

export default function PixelTransition(raw: PixelTransitionProps) {
  const props = mergeProps({ rows: 6, cols: 10, color: "#111318" }, raw)
  const cells = createMemo(() => dissolveDelays(props.rows * props.cols))

  return (
    <div class={cn("dither-pixeltrans relative overflow-hidden", props.class)}>
      {props.children}
      <div
        class="pointer-events-none absolute inset-0 grid"
        style={{
          "grid-template-columns": `repeat(${props.cols}, 1fr)`,
          "grid-template-rows": `repeat(${props.rows}, 1fr)`,
        }}
        aria-hidden="true"
      >
        <Index each={cells()}>
          {(delay) => (
            <span class="dither-cell" style={{ background: props.color, "transition-delay": `${delay()}ms` }} />
          )}
        </Index>
      </div>
    </div>
  )
}
