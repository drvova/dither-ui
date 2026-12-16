<script lang="ts">
  import type { Classed } from "../runtime/props"
  import Background from "./Background.svelte"
  import { LINE_WAVES, type LineWavesProps } from "./line-waves"

  let props: Classed<LineWavesProps> = $props()
</script>

<Background spec={LINE_WAVES} {props} />
