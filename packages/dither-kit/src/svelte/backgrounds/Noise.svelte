<script lang="ts">
  import type { Classed } from "../runtime/props"
  import Background from "./Background.svelte"
  import { NOISE, type NoiseProps } from "./noise"

  let props: Classed<NoiseProps> = $props()
</script>

<Background spec={NOISE} {props} />
