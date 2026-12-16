<!-- Locale-aware number rendering — grouping, decimals, locale through Intl,
  defaults to the house register. -->
<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { NumberTextProps } from "./props"

  let { value, decimals, locale = "en-US", grouping = true, class: className }: NumberTextProps = $props()

  const text = $derived(
    new Intl.NumberFormat(locale, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
      useGrouping: grouping,
    }).format(value),
  )
</script>

<span class={cn("tabular-nums", className)}>{text}</span>
