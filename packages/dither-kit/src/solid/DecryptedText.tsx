import { createMemo, createSignal, Index, mergeProps, onCleanup, onMount } from "solid-js"
import { pixelPrefersReducedMotion } from "../engine/pixel"
import { DECRYPT_CHARS, DECRYPT_FRAME, glyphColumn } from "../engine/text-motion"
import { latestEntry } from "../engine/visibility"
import { cn } from "../tailwind/lib"
import "../engine/DecryptedText.css"

export type DecryptedTextProps = {
  text?: string
  speed?: number
  trigger?: "view" | "hover"
  /** The glyphs a letter runs through before it settles.
   * @docs string: the glyphs a letter runs through */
  chars?: string
  class?: string
}

/** Letters that run through glyphs and settle left to right, in CSS: each
 * letter a column of its glyphs that steps up a row a frame
 * (`DecryptedText.css`), so the kit clock holds it when directed. On
 * `view` the text waits masked until it is seen; on `hover` it rests
 * whole and runs while the pointer is on it. Reduced motion shows it whole. */
export default function DecryptedText(raw: DecryptedTextProps) {
  const props = mergeProps({ text: "DECRYPTED", speed: 1, trigger: "view" as const, chars: DECRYPT_CHARS }, raw)

  const [state, setState] = createSignal<"masked" | "run">("masked")
  let el: HTMLSpanElement | undefined

  /** Frames between one letter settling and the next. */
  const every = createMemo(() => Math.max(1, Math.round(3 / Math.max(0.1, props.speed))))
  const letters = createMemo(() => [...props.text])

  onMount(() => {
    if (props.trigger === "hover" || pixelPrefersReducedMotion()) return
    if (typeof IntersectionObserver === "undefined") return void setState("run")
    const io = new IntersectionObserver((entries) => {
      if (!latestEntry(entries)?.isIntersecting) return
      setState("run")
      io.disconnect()
    })
    if (el) io.observe(el)
    onCleanup(() => io.disconnect())
  })

  return (
    <span
      ref={(node) => (el = node)}
      class={cn("dk-decrypt inline-block whitespace-pre font-mono", props.class)}
      data-decrypt={props.trigger === "hover" ? "hover" : state()}
      aria-label={props.text}
    >
      <Index each={letters()}>
        {(letter, i) => {
          // a letter settles once its frames are run: one more slot each
          const frames = () => (i + 1) * every()
          return letter() === " " ? (
            <span aria-hidden="true"> </span>
          ) : (
            <span
              aria-hidden="true"
              class="dk-decrypt-cell"
              style={{ "--dk-rows": String(frames() + 1), "--dk-dur": `${(frames() + 1) * DECRYPT_FRAME}ms` }}
            >
              <span class="dk-decrypt-column">{glyphColumn(props.chars, letter(), i, frames())}</span>
            </span>
          )
        }}
      </Index>
    </span>
  )
}
