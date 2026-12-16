<!-- Neutral SVG wrapper: no imposed stroke/fill language; the kit's own art
  direction stays in the components. A11y follows the icon rule: decorative
  by default (`aria-hidden`), `label` promotes it to an image with a name. -->
<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { SvgProps } from "./props"

  let { viewBox, label, class: className, children }: SvgProps = $props()
</script>

<svg
  {viewBox}
  role={label ? "img" : undefined}
  aria-label={label || undefined}
  aria-hidden={label ? undefined : "true"}
  focusable={label ? undefined : "false"}
  class={cn("", className)}
>{@render children?.()}</svg>
