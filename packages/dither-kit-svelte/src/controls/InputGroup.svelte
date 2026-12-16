<!-- Addon slots around a control: prefix and suffix text, icons or buttons
  in one bordered group, which owns the border and the focus-within ring. -->
<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { InputGroupProps } from "./props"

  let { class: className, prefix, suffix, children }: InputGroupProps = $props()
</script>

<div
  class={cn(
    "flex w-full items-center gap-1.5 rounded-md border border-border bg-background/60 px-2 transition-[border-color,box-shadow] focus-within:border-ring motion-reduce:transition-none",
    className,
  )}
  ><span class="shrink-0 text-[12px] text-muted-foreground">{@render prefix?.()}</span>{@render children?.()}<span
    class="shrink-0 text-[12px] text-muted-foreground">{@render suffix?.()}</span
  ></div
>
