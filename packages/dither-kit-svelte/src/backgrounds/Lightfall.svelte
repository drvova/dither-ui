<script lang="ts">
  import type { Classed } from "../runtime/props"
  import Background from "./Background.svelte"
  import { LIGHTFALL, type LightfallProps } from "./lightfall"

  let props: Classed<LightfallProps> = $props()
</script>

<Background spec={LIGHTFALL} {props} />
