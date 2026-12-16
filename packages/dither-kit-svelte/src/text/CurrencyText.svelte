<!-- Money through Intl — currency decides symbol placement, locale decides
  the grammar (both are the runtime's job, not ours). -->
<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { CurrencyTextProps } from "./props"

  let { value, currency = "USD", locale = "en-US", decimals = 2, class: className }: CurrencyTextProps = $props()

  const text = $derived(
    new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(value),
  )
</script>

<span class={cn("tabular-nums", className)}>{text}</span>
