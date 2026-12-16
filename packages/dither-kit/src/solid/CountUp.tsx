import { createMemo, createSignal, Index, mergeProps, onCleanup, onMount, Show } from "solid-js"
import { formatFixed } from "../engine/format-number"
import { countPlaces } from "../engine/text-motion"
import { latestEntry } from "../engine/visibility"
import { cn } from "../tailwind/lib"
import "../engine/CountUp.css"

export type CountUpProps = {
  /** @default required */
  to: number
  from?: number
  /** @docs number (ms) */
  duration?: number
  decimals?: number
  /** @default undefined */
  class?: string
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
      class={cn("dk-count-up inline-flex tabular-nums", props.class)}
      data-count={run() ? "run" : "wait"}
      style={{ "--dk-count-dur": `${Math.max(1, props.duration)}ms` }}
    >
      <span class="sr-only">{formatFixed(props.to, props.decimals)}</span>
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
