import { createEffect, createSignal, mergeProps, on, onMount } from "solid-js"
import { asciiArt } from "../engine/text-format"
import { cn } from "../tailwind/lib"
import "../engine/AsciiText.css"

export type AsciiTextProps = {
  text?: string
  cols?: number
  class?: string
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
    <pre class={cn("dither-ascii font-mono leading-[0.85] text-[7px]", props.class)} aria-label={props.text}>
      {art()}
    </pre>
  )
}
