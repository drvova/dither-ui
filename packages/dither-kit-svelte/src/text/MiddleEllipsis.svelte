<!-- Center-ellipsis for identifiers: paths, keys, hashes — keeps both ends
  where recognition happens. `head`/`tail` are character counts; the full
  string lands in `title`. Pure text, so it never fights `truncate`. -->
<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { MiddleEllipsisProps } from "./props"

  let { text = "", head = 8, tail = 6, title = true, class: className }: MiddleEllipsisProps = $props()

  const shown = $derived(text.length <= head + tail + 1 ? text : `${text.slice(0, head)}…${text.slice(-tail)}`)
</script>

<span title={title ? text : undefined} class={cn("inline-block max-w-full align-bottom", className)}>{shown}</span>
