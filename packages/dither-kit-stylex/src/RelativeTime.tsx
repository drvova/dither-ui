// Generated from @dither-ui/kit/solid/RelativeTime.tsx by packages/restyle/src/stylex-layer-solid.ts: edit that
// file, then npx rs test -u packages/dither-kit-stylex/tests/stylex-layer-solid.spec.ts
import { createMemo, createSignal, mergeProps, onCleanup, onMount } from "solid-js"
import { formatRelative } from "@dither-ui/kit/engine/text-format.ts"
import { cn, type StyleProp } from "./lib"

export type RelativeTimeProps = {
  /** @default required */
  date: Date | string | number
  locale?: string
  /** @docs boolean (re-tick) */
  auto?: boolean
  /** @docs number (frozen clock)
   * @default Date.now() */
  now?: number
  /** @docs number (ms)
   * @default 30000 */
  updateInterval?: number
  class?: string
  xstyle?: StyleProp
}

/** "3 minutes ago" / "in 2 days" through Intl.RelativeTimeFormat — the unit
 * ladder picks the largest sane unit, `numeric: "auto"` turns zero into
 * "now". `auto` re-ticks on an interval (a non-zero updateInterval makes
 * itself a second tick); pass `now` for a frozen, testable clock. */
export default function RelativeTime(raw: RelativeTimeProps) {
  const props = mergeProps({ locale: "en-US", auto: true, updateInterval: 30_000 }, raw)

  const [tick, setTick] = createSignal(0)
  let timer: ReturnType<typeof setInterval> | null = null

  // The timer starts in the browser only: a server render must leave none.
  onMount(() => {
    if (props.auto && props.now === undefined && props.updateInterval > 0) {
      timer = setInterval(() => setTick((n) => n + 1), props.updateInterval)
    }
  })
  onCleanup(() => {
    if (timer) clearInterval(timer)
  })

  const text = createMemo(() => {
    void tick() // timer ticks re-run the format
    return formatRelative(props.date, props.now ?? Date.now(), props.locale)
  })

  return <time class={cn(props.xstyle, props.class)}>{text()}</time>
}
