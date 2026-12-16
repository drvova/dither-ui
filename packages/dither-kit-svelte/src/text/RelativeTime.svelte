<!-- "3 minutes ago" / "in 2 days" through Intl.RelativeTimeFormat — the unit
  ladder picks the largest sane unit, `numeric: "auto"` turns zero into
  "now". `auto` re-ticks on an interval (a non-zero updateInterval makes
  itself a second tick); pass `now` for a frozen, testable clock. -->
<script lang="ts">
  import { onMount } from "svelte"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import { formatRelative } from "@dither-ui/kit/engine/text-format.ts"
  import type { RelativeTimeProps } from "./props"

  let { date, locale = "en-US", auto = true, now, updateInterval = 30_000, class: className }: RelativeTimeProps =
    $props()

  let tick = $state(0)

  // The timer starts in the browser only: a server render must leave none.
  onMount(() => {
    if (!auto || now !== undefined || updateInterval <= 0) return
    const timer = setInterval(() => tick++, updateInterval)
    return () => clearInterval(timer)
  })

  const text = $derived.by(() => {
    void tick // timer ticks re-run the format
    return formatRelative(date, now ?? Date.now(), locale)
  })
</script>

<time class={cn(className)}>{text}</time>
