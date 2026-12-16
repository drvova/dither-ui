<script lang="ts">
  import type { Classed } from "../runtime/props"
  import Background from "./Background.svelte"
  import { META_BALLS, type MetaBallsProps } from "./meta-balls"

  let props: Classed<MetaBallsProps> = $props()
</script>

<Background spec={META_BALLS} {props} />
