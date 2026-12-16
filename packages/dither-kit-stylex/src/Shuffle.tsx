// Generated from @dither-ui/kit/solid/Shuffle.tsx by packages/restyle/src/stylex-layer-solid.ts: edit that
// file, then npx rs test -u packages/dither-kit-stylex/tests/stylex-layer-solid.spec.ts
import { createMemo, For, mergeProps, Show } from "solid-js"
import { shuffleSeed } from "@dither-ui/kit/engine/text-motion.ts"
import { cn, type StyleProp } from "./lib"
import "@dither-ui/kit/engine/Shuffle.css"
import * as stylex from "@stylexjs/stylex"

const styles = stylex.create({
  text: { display: "inline-block" },
})

export type ShuffleProps = {
  text?: string
  /** @docs number (ms) */
  stagger?: number
  /** @docs number (ms) */
  duration?: number
  /** @default 0 */
  replayToken?: number
  class?: string
  xstyle?: StyleProp
}

export default function Shuffle(raw: ShuffleProps) {
  const props = mergeProps({ text: "Shuffle in", stagger: 55, duration: 650 }, raw)

  const chars = createMemo(() =>
    [...props.text].map((ch, i) => ({
      ch: ch === " " ? " " : ch,
      dx: (shuffleSeed(i, 1) - 0.5) * 2, // -1..1 em
      dy: (shuffleSeed(i, 2) - 0.5) * 1.4,
      rot: (shuffleSeed(i, 3) - 0.5) * 40,
    })),
  )
  const runKey = createMemo(() => `${props.text}-${props.replayToken ?? 0}`)

  // Keyed on the run: a new text or token makes the line anew, so it shuffles in again.
  return (
    <Show when={runKey()} keyed>
      {(_run) => (
        <span class={cn(styles.text, props.xstyle, props.class)} aria-label={props.text}>
          <For each={chars()}>
            {(c, i) => (
              <span
                aria-hidden="true"
                class="dither-shuffle-char"
                style={{
                  "animation-delay": `${i() * props.stagger}ms`,
                  "animation-duration": `${props.duration}ms`,
                  "--dx": `${c.dx}em`,
                  "--dy": `${c.dy}em`,
                  "--rot": `${c.rot}deg`,
                }}
              >
                {c.ch}
              </span>
            )}
          </For>
        </span>
      )}
    </Show>
  )
}
