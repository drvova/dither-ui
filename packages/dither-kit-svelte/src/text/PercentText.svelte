<!-- Ratio → percent. Input is the FRACTION (0.42 → 42%) because that is what
  Intl's percent style expects; decimals default to zero for the clean read. -->
<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { PercentTextProps } from "./props"

  let { value, decimals = 0, locale = "en-US", class: className }: PercentTextProps = $props()

  const text = $derived(
    new Intl.NumberFormat(locale, {
      style: "percent",
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(value),
  )
</script>

<span class={cn("tabular-nums", className)}>{text}</span>
