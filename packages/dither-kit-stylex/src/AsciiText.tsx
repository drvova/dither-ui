// Generated from @dither-ui/kit/solid/AsciiText.tsx by packages/restyle/src/stylex-layer-solid.ts: edit that
// file, then npx rs test -u packages/dither-kit-stylex/tests/stylex-layer-solid.spec.ts
import { createEffect, createSignal, mergeProps, on, onMount } from "solid-js"
import { asciiArt } from "@dither-ui/kit/engine/text-format.ts"
import { cn, type StyleProp } from "./lib"
import "@dither-ui/kit/engine/AsciiText.css"
import * as stylex from "@stylexjs/stylex"

const styles = stylex.create({
  pre: { fontFamily: "var(--font-mono)", fontSize: "7px", lineHeight: "0.85" },
})

export type AsciiTextProps = {
  text?: string
  cols?: number
  class?: string
  xstyle?: StyleProp
}

export default function AsciiText(raw: AsciiTextProps) {
  const props = mergeProps({ text: "DITHER", cols: 64 }, raw)
  const [art, setArt] = createSignal("")

  // Rasterise the word to an offscreen canvas, then map coverage to an ASCII
  // ramp — a static, on-brand ASCII render. Client-only (canvas), SSR-safe.
  function build() {
    const out = asciiArt(props.text, props.cols)
    if (out !== null) setArt(out)
  }

  onMount(() => {
    build()
    createEffect(on(() => [props.text, props.cols], build, { defer: true }))
  })

  return (
    <pre class={cn([styles.pre, "dither-ascii"], props.xstyle, props.class)} aria-label={props.text}>
      {art()}
    </pre>
  )
}
