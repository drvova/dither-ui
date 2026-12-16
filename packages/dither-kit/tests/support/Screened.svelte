<!-- Any component printed through a DitherScreen, for the specs. -->
<script lang="ts">
  import type { Component } from "svelte"
  import type { ScreenKind } from "../../src/engine/pixel.ts"
  import DitherScreen from "../../src/svelte/DitherScreen.svelte"

  let { screen, of: Of, ...rest }: { screen: ScreenKind; of: Component<Record<string, unknown>> } = $props()
</script>

<DitherScreen {screen}>
  <Of {...rest} />
</DitherScreen>
