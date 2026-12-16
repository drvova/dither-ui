<!-- An Icon under an IconSprite, for the specs. -->
<script lang="ts">
  import Icon from "../../src/svelte/primitives/Icon.svelte"
  import IconSprite from "../../src/svelte/primitives/IconSprite.svelte"
  import type { IconProps } from "../../src/svelte/primitives/props"

  let { sprite, ...rest }: IconProps & { sprite: string | null } = $props()
</script>

<IconSprite value={sprite}>
  <Icon {...rest} />
</IconSprite>
