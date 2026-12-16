<!-- Screen-reader-only content. `focusable` reveals it on keyboard focus
  with skip-link styling: the pattern for "visible only to whom it matters",
  and the a11y-floor alternative to `aria-label` when the label must also
  exist in the reading order. -->
<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { VisuallyHiddenProps } from "./props"

  let { focusable = false, class: className, children, ...rest }: VisuallyHiddenProps = $props()
</script>

<span
  {...rest}
  class={cn(
    "sr-only",
    focusable &&
      "focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:border focus:bg-background focus:px-2 focus:py-1 focus:text-[11px] focus:text-foreground",
    className,
  )}
>{@render children?.()}</span>
