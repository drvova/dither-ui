<script lang="ts">
  // The site's one stylesheet, under every page, and the site's sprite
  // (`shared/ui/sprite.ts`) for every kit glyph on its pages.
  import "../app.css"
  import type { Snippet } from "svelte"
  import { IconSprite } from "@dither-ui/kit"
  import { spriteUrl } from "@/shared/ui/sprite"

  let { children }: { children: Snippet } = $props()
</script>

<IconSprite value={spriteUrl()}>{@render children()}</IconSprite>
