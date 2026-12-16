<!-- Date → localized text. Default is the medium date + short time register;
  any Intl.DateTimeFormatOptions shape overrides it (pass `timeZone` inside
  options for deterministic cross-machine rendering). An unparseable date
  renders an em dash — visible, not silent. -->
<script lang="ts" module>
  const DEFAULT_OPTIONS: Intl.DateTimeFormatOptions = { dateStyle: "medium", timeStyle: "short" }
</script>

<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { DateTimeTextProps } from "./props"

  let { date = "", locale = "en-US", options, class: className }: DateTimeTextProps = $props()

  const text = $derived.by(() => {
    const d = new Date(date)
    if (Number.isNaN(d.getTime())) return "—"
    return d.toLocaleString(locale, options ?? DEFAULT_OPTIONS)
  })
</script>

<span class={cn("tabular-nums", className)}>{text}</span>
