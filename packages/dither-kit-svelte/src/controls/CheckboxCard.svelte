<!-- The whole card is the checkbox's label — title and description ride
  along, one click anywhere toggles, the peer focus ring shows keyboard
  focus. Checkbox stays the source of truth (native semantics preserved). -->
<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import Checkbox from "./Checkbox.svelte"
  import type { CheckboxCardProps } from "./props"
  import "@dither-ui/kit/engine/CheckboxCard.css"

  let {
    modelValue,
    label = "",
    description,
    onUpdateModelValue,
    disabled = false,
    class: className,
    children,
  }: CheckboxCardProps = $props()
</script>

<label
  class={cn(
    "dk-check-card flex cursor-pointer items-start gap-3 rounded-md border border-border/70 bg-card/40 p-3 transition-colors hover:border-foreground/30 motion-reduce:transition-none",
    disabled && "pointer-events-none opacity-40",
    className,
  )}
  ><Checkbox
    modelValue={modelValue ?? false}
    {disabled}
    class="mt-0.5"
    onUpdateModelValue={(value) => onUpdateModelValue?.(value)}
  /><span class="grid gap-1"
    >{#if label}<span class="text-[13px] font-medium leading-none text-foreground">{label}</span>{/if}{#if description}<span
        class="text-[12px] leading-snug text-muted-foreground">{description}</span
      >{/if}<span class="text-[12px] leading-snug text-muted-foreground">{@render children?.()}</span></span
  ></label
>
