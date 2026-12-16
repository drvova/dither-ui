<!-- Text primitive on the site's native type scale. `as` picks the element
  (p default; span/h3/li/… for context), `tone` maps to the shadcn token
  utilities (`faint` shares the muted ink: no text drops under AA), `size` to
  the 11–15px scale the docs use — anything else (leading, tracking, weight)
  rides along in `class`. -->
<script lang="ts" module>
  const TONES = {
    default: "text-foreground",
    muted: "text-muted-foreground",
    faint: "text-muted-foreground",
  } as const

  const SIZES = {
    xs: "text-[11px]",
    sm: "text-[12px]",
    md: "text-[13px]",
    lg: "text-[15px]",
  } as const
</script>

<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { TextProps } from "./props"

  let { as = "p", tone = "default", size, class: className, children, ...rest }: TextProps = $props()
</script>

<svelte:element this={as} {...rest} class={cn(size && SIZES[size], TONES[tone], className)}
  >{@render children?.()}</svelte:element
>
