// Generated from @dither-ui/kit/solid/PixelTransition.tsx by packages/restyle/src/stylex-layer-solid.ts: edit that
// file, then npx rs test -u packages/dither-kit-stylex/tests/stylex-layer-solid.spec.ts
import { createMemo, Index, type JSX, mergeProps } from "solid-js"
import { dissolveDelays } from "@dither-ui/kit/engine/effect-motion.ts"
import { cn, type StyleProp } from "./lib"
import "@dither-ui/kit/engine/PixelTransition.css"
import * as stylex from "@stylexjs/stylex"

const styles = stylex.create({
  grid: { pointerEvents: "none", position: "absolute", inset: "0px", display: "grid" },
  frame: { position: "relative", overflow: "hidden" },
})

export type PixelTransitionProps = {
  rows?: number
  cols?: number
  /** @docs string (hex) */
  color?: string
  class?: string
  xstyle?: StyleProp
  /** @docs content */
  children?: JSX.Element
}

export default function PixelTransition(raw: PixelTransitionProps) {
  const props = mergeProps({ rows: 6, cols: 10, color: "#111318" }, raw)
  const cells = createMemo(() => dissolveDelays(props.rows * props.cols))

  return (
    <div class={cn([styles.frame, "dither-pixeltrans"], props.xstyle, props.class)}>
      {props.children}
      <div
        {...stylex.props(styles.grid)}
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
