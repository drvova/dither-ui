<!-- Bytes → human units. 1024-based (the convention disk tools actually use),
  sub-KB sizes stay whole numbers, sign preserved. -->
<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import { formatFileSize } from "@dither-ui/kit/engine/text-format.ts"
  import type { FileSizeTextProps } from "./props"

  let { bytes = 0, decimals = 1, locale = "en-US", class: className }: FileSizeTextProps = $props()
</script>

<span class={cn("tabular-nums", className)}>{formatFileSize(bytes, decimals, locale)}</span>
