<!-- A real `<label>` — pairs with controls through the `for` attr (or by
  nesting), which is the whole point over a styled span. -->
<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { LabelProps } from "./props"

  let { required = false, class: className, children, ...rest }: LabelProps = $props()
</script>

<label {...rest} class={cn("inline-flex items-center gap-1 text-[12px] text-foreground", className)}
  >{@render children?.()}{#if required}<span class="text-muted-foreground" aria-hidden="true">*</span>{/if}</label
>
