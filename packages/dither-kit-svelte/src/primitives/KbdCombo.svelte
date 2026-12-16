<!-- A key combo as one readable unit: `["⌘", "K"]` renders ⌘ + K with the
  separators Kbd uses; single keys go through DitherKbd directly. -->
<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import DitherKbd from "./DitherKbd.svelte"
  import type { KbdComboProps } from "./props"

  let { keys = ["⌘", "K"], separator = "+", class: className }: KbdComboProps = $props()

  const list = $derived(keys.filter(Boolean))
</script>

<span class={cn("inline-flex items-center gap-1", className)} aria-label="Keyboard shortcut">{#each list as k, i (i)}<DitherKbd>{k}</DitherKbd>{#if i < list.length - 1}<span class="text-muted-foreground/70" aria-hidden="true">{separator}</span>{/if}{/each}</span>
