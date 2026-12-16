import { createMemo, mergeProps } from "solid-js"
import { formatFileSize } from "../engine/text-format"
import { cn } from "../tailwind/lib"

/** Bytes → human units. 1024-based (the convention disk tools actually use),
 * sub-KB sizes stay whole numbers, sign preserved. */
export type FileSizeTextProps = {
  bytes?: number
  /** @docs number (≥ 1KB) */
  decimals?: number
  locale?: string
  class?: string
}

export default function FileSizeText(raw: FileSizeTextProps) {
  const props = mergeProps({ bytes: 0, decimals: 1, locale: "en-US" }, raw)

  const text = createMemo(() => formatFileSize(props.bytes, props.decimals, props.locale))

  return <span class={cn("tabular-nums", props.class)}>{text()}</span>
}
