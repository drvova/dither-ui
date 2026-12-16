<!-- The anchor, dressed: house underline treatment (hairline, grows its
  offset, brightens on hover) and inheritable color so it sits in prose. -->
<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { LinkProps } from "./props"

  let { href, external = false, class: className, children, ...rest }: LinkProps = $props()
</script>

<a
  {href}
  target={external ? "_blank" : undefined}
  rel={external ? "noreferrer" : undefined}
  {...rest}
  class={cn(
    "underline decoration-border underline-offset-4 transition-colors hover:decoration-foreground/60",
    className,
  )}
>{@render children?.()}</a>
