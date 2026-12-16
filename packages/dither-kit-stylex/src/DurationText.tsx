// Generated from @dither-ui/kit/solid/DurationText.tsx by packages/restyle/src/stylex-layer-solid.ts: edit that
// file, then npx rs test -u packages/dither-kit-stylex/tests/stylex-layer-solid.spec.ts
import { createMemo, mergeProps } from "solid-js"
import { formatDuration } from "@dither-ui/kit/engine/text-format.ts"
import { cn, type StyleProp } from "./lib"

export type DurationTextProps = { ms?: number; class?: string; xstyle?: StyleProp }

/** Milliseconds → a smart human duration: precision drops as magnitude grows
 * (500ms → 45s → 2m 5s → 22h 20m → 1d 1h), no zero-padding clutter. */
export default function DurationText(raw: DurationTextProps) {
  const props = mergeProps({ ms: 0 }, raw)

  const text = createMemo(() => formatDuration(props.ms))

  return <span class={cn(props.xstyle, props.class)}>{text()}</span>
}
