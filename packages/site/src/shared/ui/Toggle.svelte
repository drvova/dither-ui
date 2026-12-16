<!-- A labelled checkbox. -->
<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import { breakable } from "@/shared/lib/words"
  import type { ToggleProps } from "./props"

  let { modelValue, label, class: className, onUpdateModelValue, ...rest }: ToggleProps = $props()
</script>

<label
  {...rest}
  class={cn("flex min-h-6 cursor-pointer items-center gap-1.5 text-[11px] text-muted-foreground", className)}
  ><input
    type="checkbox"
    name={label}
    checked={modelValue}
    class="accent-foreground"
    onchange={(e) => onUpdateModelValue?.(e.currentTarget.checked)}
  />{breakable(label)}</label
>
