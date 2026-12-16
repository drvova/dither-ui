<script lang="ts">
  import type { Classed } from "../runtime/props"
  import Background from "./Background.svelte"
  import { WAVES, type WavesProps } from "./waves"

  let props: Classed<WavesProps> = $props()
</script>

<Background spec={WAVES} {props} />
