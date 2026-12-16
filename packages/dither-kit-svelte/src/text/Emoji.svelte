<!-- An emoji as an IMAGE with a real accessible name: `role="img"` +
  `aria-label` gives screen readers one predictable announcement instead of
  whatever the glyph's unicode name happens to be. Pass the character, pass
  what it means here. -->
<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { EmojiProps } from "./props"

  let { char = "✨", label = "", class: className }: EmojiProps = $props()
</script>

<span role="img" aria-label={label || undefined} class={cn("inline-block leading-none", className)}>{char}</span>
