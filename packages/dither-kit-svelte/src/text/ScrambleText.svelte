<!-- Text that scrambles under the pointer and settles left to right: the
  decrypt run on hover, over a wider glyph set and a quicker settle. -->
<script lang="ts" module>
  const CHARS = "!<>-_\\/[]{}=+*^?#$%&ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"
</script>

<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import DecryptedText from "./DecryptedText.svelte"
  import type { ScrambleTextProps } from "./props"

  let { text = "Hover to scramble", speed = 1, class: className }: ScrambleTextProps = $props()
</script>

<DecryptedText {text} speed={speed * 1.5} trigger="hover" chars={CHARS} class={cn("cursor-default", className)} />
