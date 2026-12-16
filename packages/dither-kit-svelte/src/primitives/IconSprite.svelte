<!-- Where the glyphs' `<symbol>`s are for every `Icon` inside: a sprite
  file's URL, `""` for a `DitherIconSet` mounted in the page, or `null` for
  none, every icon drawing its own paths. -->
<script lang="ts">
  import { provideIconSprite } from "./icon-sprite"
  import type { IconSpriteProps } from "./props"

  let { value, children }: IconSpriteProps = $props()
  provideIconSprite(() => value)
</script>

{@render children?.()}
