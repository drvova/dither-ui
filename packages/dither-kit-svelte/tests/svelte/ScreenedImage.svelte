<!-- A DitherImage printed through a DitherScreen, for the spec. -->
<script lang="ts">
  import DitherImage from "../../src/DitherImage.svelte"
  import DitherScreen from "../../src/DitherScreen.svelte"
  import type { DitherImageProps } from "../../src/index"
  import type { ScreenKind } from "@dither-ui/kit/engine/pixel.ts"

  let { screen, ...image }: DitherImageProps & { screen: ScreenKind } = $props()
</script>

<DitherScreen {screen}>
  <DitherImage {...image} />
</DitherScreen>
