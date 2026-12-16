<script lang="ts">
  import type { Classed } from "../runtime/props"
  import Background from "./Background.svelte"
  import { BALLPIT, type BallpitProps } from "./ballpit"

  let props: Classed<BallpitProps> = $props()
</script>

<Background spec={BALLPIT} {props} />
