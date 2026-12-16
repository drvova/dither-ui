<!-- Intl.PluralRules as a slot switch: the category (one/few/many/other…)
  picks the slot, the default slot is the fallback, and every slot receives
  `count` so the sentence can place it. Languages with richer plural
  categories just get more named slots — no conditionals in the caller. -->
<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { PluralTextProps } from "./props"

  let { count = 0, locale = "en", class: className, children, ...slots }: PluralTextProps = $props()

  const slot = $derived(slots[new Intl.PluralRules(locale).select(count)] ?? children)
</script>

<span class={cn(className)}>{@render slot?.({ count })}</span>
