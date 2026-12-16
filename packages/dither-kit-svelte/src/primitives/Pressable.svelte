<!-- A native `button` (type=button so it never submits a form by accident)
  with the house press affordance, a short scale-down under the finger/Enter
  key, that looks like a button out of the box: `solid` (the default),
  `outline`, `ghost`, or `plain`, the bare base with no look of its own.
  Focus wears the theme's ring; `disabled` behaves natively. -->
<script lang="ts" module>
  import type { PressableVariant } from "./props"

  /** Every look but plain: a 40px key of mono type, its words centred. */
  const KEY =
    "inline-flex min-h-10 items-center justify-center gap-2 rounded-md px-4 py-2 font-mono text-xs font-medium transition-[background-color,border-color,color,scale] active:scale-[0.97] motion-reduce:transition-none"
  const LOOK: Record<Exclude<PressableVariant, "plain">, string> = {
    solid: "bg-foreground text-background hover:bg-foreground/85",
    outline: "border border-border bg-background/60 text-foreground hover:border-foreground/25 hover:bg-muted",
    ghost: "text-foreground hover:bg-muted",
  }
</script>

<script lang="ts">
  import { CONTROL_BUTTON } from "@dither-ui/kit/tailwind/control.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { PressableProps } from "./props"

  let {
    type = "button",
    variant = "solid",
    disabled = false,
    class: className,
    children,
    ...rest
  }: PressableProps = $props()
</script>

<button
  {...rest}{type}{disabled}
  class={cn(
    variant === "plain" ? "transition-transform active:scale-[0.97]" : [CONTROL_BUTTON, KEY, LOOK[variant]],
    className,
  )}
>{@render children?.()}</button>
