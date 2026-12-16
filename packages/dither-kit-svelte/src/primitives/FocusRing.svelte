<!-- Container-level focus highlight: wraps a control group and shows the
  ring while anything inside holds focus (`focus-within`), so keyboard users
  can see WHICH group is active; the individual control keeps the global
  `:focus-visible` floor. -->
<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { FocusRingProps } from "./props"

  let { class: className, children }: FocusRingProps = $props()
</script>

<div
  class={cn(
    "rounded-md focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-background",
    className,
  )}
>{@render children?.()}</div>
