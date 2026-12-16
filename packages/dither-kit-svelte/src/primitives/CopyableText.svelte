<!-- One-tap copy around a piece of text: the value travels through the
  shared Clipboard primitive (live-region announcement included), the
  trigger is an icon button that flips Copy to Check. -->
<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import Clipboard from "./Clipboard.svelte"
  import Icon from "./Icon.svelte"
  import type { CopyableTextProps } from "./props"

  let { value = "", label = "Copy", size = 14, class: className, children: slot }: CopyableTextProps = $props()
</script>

<Clipboard {value}>{#snippet children(scope)}<button
      type="button"
      aria-label={scope.copied ? "Copied" : label}
      class={cn(
        "inline-flex items-center gap-1.5 rounded border border-border/60 px-2 py-1 text-[11px] text-muted-foreground transition-colors hover:text-foreground",
        className,
      )}
    ><Icon name={scope.copied ? "Check" : "Copy"} {size} />{@render slot?.(scope)}</button>{/snippet}</Clipboard>
