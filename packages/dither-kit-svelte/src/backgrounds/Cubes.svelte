<script lang="ts">
  import type { Classed } from "../runtime/props"
  import Background from "./Background.svelte"
  import { CUBES, type CubesProps } from "./cubes"

  let props: Classed<CubesProps> = $props()
</script>

<Background spec={CUBES} {props} />
