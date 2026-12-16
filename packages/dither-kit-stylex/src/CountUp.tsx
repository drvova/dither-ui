// Generated from @dither-ui/kit/solid/CountUp.tsx by packages/restyle/src/stylex-layer-solid.ts: edit that
// file, then npx rs test -u packages/dither-kit-stylex/tests/stylex-layer-solid.spec.ts
import { createMemo, createSignal, Index, mergeProps, onCleanup, onMount, Show } from "solid-js"
import { formatFixed } from "@dither-ui/kit/engine/format-number.ts"
import { countPlaces } from "@dither-ui/kit/engine/text-motion.ts"
import { latestEntry } from "@dither-ui/kit/engine/visibility.ts"
import { cn, type StyleProp } from "./lib"
import "@dither-ui/kit/engine/CountUp.css"
import * as stylex from "@stylexjs/stylex"

const styles = stylex.create({
  text: {
    position: "absolute",
    width: "1px",
    height: "1px",
    padding: "0",
    margin: "-1px",
    overflow: "hidden",
    clipPath: "inset(50%)",
    whiteSpace: "nowrap",
    borderWidth: "0",
  },
  row: { display: "inline-flex", fontVariantNumeric: "   tabular-nums " },
})

export type CountUpProps = {
  /** @default required */
  to: number
  from?: number
  /** @docs number (ms) */
  duration?: number
  decimals?: number
  /** @default undefined */
  class?: string
  xstyle?: StyleProp
}

/** A count from `from` to `to` that runs once it is seen: each digit an
 * odometer column rolling on an ease-out over `duration` (`CountUp.css`),
 * so the kit clock holds it when directed. Reduced motion shows the end. */
export default function CountUp(raw: CountUpProps) {
  const props = mergeProps({ from: 0, duration: 1500, decimals: 0 }, raw)

  let el: HTMLSpanElement | undefined
  const [run, setRun] = createSignal(false)
  const places = createMemo(() => countPlaces(props.from, props.to, props.decimals))

  onMount(() => {
    if (typeof IntersectionObserver === "undefined") return void setRun(true)
    const io = new IntersectionObserver((entries) => {
      if (!latestEntry(entries)?.isIntersecting) return
      setRun(true)
      io.disconnect()
    })
    if (el) io.observe(el)
    onCleanup(() => io.disconnect())
  })

  return (
    <span
      ref={(node) => (el = node)}
      class={cn([styles.row, "dk-count-up"], props.xstyle, props.class)}
      data-count={run() ? "run" : "wait"}
      style={{ "--dk-count-dur": `${Math.max(1, props.duration)}ms` }}
    >
      <span {...stylex.props(styles.text)}>{formatFixed(props.to, props.decimals)}</span>
      <Index each={places()}>
        {(place) => (
          <Show when={place().rows} fallback={<span aria-hidden="true">{place().char}</span>}>
            <span aria-hidden="true" class="dk-count-cell">
              <span
                class="dk-count-column"
                style={{ "--dk-start": String(place().start), "--dk-end": String(place().end) }}
              >
                {Array.from({ length: place().rows }, (_, r) => r % 10).join("\n")}
              </span>
            </span>
          </Show>
        )}
      </Index>
    </span>
  )
}
