<!-- Milliseconds → a smart human duration: precision drops as magnitude grows
  (500ms → 45s → 2m 5s → 22h 20m → 1d 1h), no zero-padding clutter. -->
<script lang="ts">
  import { cn } from "../../tailwind/lib.ts"
  import { formatDuration } from "../../engine/text-format.ts"
  import type { DurationTextProps } from "./props"

  let { ms = 0, class: className }: DurationTextProps = $props()
</script>

<span class={cn(className)}>{formatDuration(ms)}</span>
