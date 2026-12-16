import { createMemo, mergeProps } from "solid-js"
import { formatDuration } from "../engine/text-format"
import { cn } from "../tailwind/lib"

export type DurationTextProps = { ms?: number; class?: string }

/** Milliseconds → a smart human duration: precision drops as magnitude grows
 * (500ms → 45s → 2m 5s → 22h 20m → 1d 1h), no zero-padding clutter. */
export default function DurationText(raw: DurationTextProps) {
  const props = mergeProps({ ms: 0 }, raw)

  const text = createMemo(() => formatDuration(props.ms))

  return <span class={cn(props.class)}>{text()}</span>
}
