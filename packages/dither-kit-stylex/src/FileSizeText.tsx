// Generated from @dither-ui/kit/solid/FileSizeText.tsx by packages/restyle/src/stylex-layer-solid.ts: edit that
// file, then npx rs test -u packages/dither-kit-stylex/tests/stylex-layer-solid.spec.ts
import { createMemo, mergeProps } from "solid-js"
import { formatFileSize } from "@dither-ui/kit/engine/text-format.ts"
import { cn, type StyleProp } from "./lib"
import * as stylex from "@stylexjs/stylex"

const styles = stylex.create({
  text: { fontVariantNumeric: "   tabular-nums " },
})

/** Bytes → human units. 1024-based (the convention disk tools actually use),
 * sub-KB sizes stay whole numbers, sign preserved. */
export type FileSizeTextProps = {
  bytes?: number
  /** @docs number (≥ 1KB) */
  decimals?: number
  locale?: string
  class?: string
  xstyle?: StyleProp
}

export default function FileSizeText(raw: FileSizeTextProps) {
  const props = mergeProps({ bytes: 0, decimals: 1, locale: "en-US" }, raw)

  const text = createMemo(() => formatFileSize(props.bytes, props.decimals, props.locale))

  return <span class={cn(styles.text, props.xstyle, props.class)}>{text()}</span>
}
