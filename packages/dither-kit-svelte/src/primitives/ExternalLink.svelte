<!-- External link: new-tab semantics done right (`target=_blank
  rel=noreferrer`) plus the ExternalLink glyph after the label, the pattern
  every outbound link in this kit follows. -->
<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import Icon from "./Icon.svelte"
  import Link from "./Link.svelte"
  import type { ExternalLinkProps } from "./props"

  let { iconSize = 12, class: className, children, ...rest }: ExternalLinkProps = $props()
</script>

<Link {...rest} external class={cn("inline-flex items-center gap-1", className)}>{@render children?.()}<Icon name="ExternalLink" size={iconSize} class="shrink-0 opacity-70" /></Link>
