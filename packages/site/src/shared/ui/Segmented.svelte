<!-- One choice among a few, as pressed keys. `labels` names an option where
  its value is not how a reader writes it (a styling system's proper name);
  unnamed options show their value. -->
<script lang="ts" generics="T extends string | number">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import { breakable } from "@/shared/lib/words"
  import type { SegmentedProps } from "./props"

  let {
    options,
    modelValue,
    label,
    labels,
    class: className,
    onUpdateModelValue,
    ...rest
  }: SegmentedProps<T> = $props()
</script>

<div {...rest} class={cn("flex items-center gap-2", className)}>{#if label}<span
      class="prop-name text-[11px] text-muted-foreground">{breakable(label)}</span
    >{/if}<div class="flex flex-1 flex-wrap rounded-md border border-border bg-background/60 p-0.5">{#each options as opt (opt)}<button
        type="button"
        aria-pressed={opt === modelValue}
        class={cn(
          "min-h-6 rounded-[5px] px-2 text-[11px] leading-none transition-colors",
          opt === modelValue ? "ring-on" : "text-muted-foreground hover:text-foreground",
        )}
        onclick={() => onUpdateModelValue?.(opt)}>{labels?.[String(opt)] ?? opt}</button
      >{/each}</div
  ></div>
