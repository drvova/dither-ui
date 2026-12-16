<!-- A DitherImage printed through a DitherScreen, for the spec. -->
<script lang="ts">
  import DitherImage from "../../src/svelte/DitherImage.svelte"
  import DitherScreen from "../../src/svelte/DitherScreen.svelte"
  import type { DitherImageProps } from "../../src/svelte/index"
  import type { ScreenKind } from "../../src/engine/pixel.ts"

  let { screen, ...image }: DitherImageProps & { screen: ScreenKind } = $props()
</script>

<DitherScreen {screen}>
  <DitherImage {...image} />
</DitherScreen>
