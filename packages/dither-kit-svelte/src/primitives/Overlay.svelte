<!-- Full-cover layer primitive: fixed dim over the app (dialogs, drawers,
  busy states). Decorative and click-transparent by default; flip
  `interactive` to make it catch pointer events (dismissable scrims), which
  also lifts the aria-hidden so its children stay reachable. -->
<script lang="ts" module>
  const DIMS = {
    none: "",
    soft: "bg-background/20",
    medium: "bg-background/40",
    strong: "bg-background/60",
  } as const
</script>

<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { OverlayProps } from "./props"

  let { dim = "soft", interactive = false, class: className, children, ...rest }: OverlayProps = $props()
</script>

<div
  {...rest}
  class={cn(
    "fixed inset-0 z-40",
    DIMS[dim],
    interactive ? "pointer-events-auto" : "pointer-events-none",
    className,
  )}
  aria-hidden={interactive ? undefined : "true"}
>{@render children?.()}</div>
