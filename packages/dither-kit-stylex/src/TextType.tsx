// Generated from @dither-ui/kit/solid/TextType.tsx by packages/restyle/src/stylex-layer-solid.ts: edit that
// file, then npx rs test -u packages/dither-kit-stylex/tests/stylex-layer-solid.spec.ts
import { createMemo, For, Index, mergeProps, Show } from "solid-js"
import { TYPE_LEAD, typedLetters } from "@dither-ui/kit/engine/text-motion.ts"
import { cn, type StyleProp } from "./lib"
import "@dither-ui/kit/engine/TextType.css"
import * as stylex from "@stylexjs/stylex"

const styles = stylex.create({
  text: { display: "inline-block", whiteSpace: "pre" },
})

export type TextTypeProps = {
  /** @default ['Type this out.', 'Then this.'] */
  texts?: string[]
  /** @docs number (ms) */
  typingSpeed?: number
  /** @docs number (ms) */
  deletingSpeed?: number
  /** @docs number (ms) */
  pause?: number
  loop?: boolean
  cursor?: boolean
  class?: string
  xstyle?: StyleProp
}

/** Lines typed out, held, deleted and the next typed, in CSS: one clock on
 * the host (`TextType.css`) and every letter shown inside its own time, so
 * the kit clock holds it when directed. Reduced motion shows the first
 * line whole. */
export default function TextType(raw: TextTypeProps) {
  const props = mergeProps(
    {
      texts: ["Type this out.", "Then this."],
      typingSpeed: 60,
      deletingSpeed: 35,
      pause: 1400,
      loop: true,
      cursor: true,
    },
    raw,
  )

  const list = createMemo(() => (props.texts.length ? props.texts : [""]))
  const run = createMemo(() =>
    typedLetters({
      texts: list(),
      typingSpeed: props.typingSpeed,
      deletingSpeed: props.deletingSpeed,
      pause: props.pause,
      loop: props.loop,
    }),
  )
  /** Where the first line stands whole, ms: what reduced motion shows. */
  const rest = createMemo(() => {
    const first = run().lines[0] ?? []
    return first.length ? first[first.length - 1]!.from : 0
  })

  return (
    <span
      class={cn([styles.text, "dk-text-type"], props.xstyle, props.class)}
      style={{
        "--dk-type-period": `${run().period}ms`,
        "--dk-type-span": String(run().period),
        "--dk-type-rest": String(rest() / run().period),
        "--dk-type-lead": `${TYPE_LEAD}ms`,
        "--dk-type-loops": props.loop ? "infinite" : "1",
      }}
      aria-label={list().join(" ")}
    >
      <span aria-hidden="true">
        <For each={run().lines}>
          {(line) => (
            <Index each={line}>
              {(letter) => (
                <span
                  class="dk-type-char"
                  style={{
                    "--dk-from": String(letter().from),
                    "--dk-to": String(Number.isFinite(letter().to) ? letter().to : 1e9),
                  }}
                >
                  {letter().char}
                </span>
              )}
            </Index>
          )}
        </For>
      </span>
      <Show when={props.cursor}>
        <span class="dither-caret" aria-hidden="true">
          |
        </span>
      </Show>
    </span>
  )
}
