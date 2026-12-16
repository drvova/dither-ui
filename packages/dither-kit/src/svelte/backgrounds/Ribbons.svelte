<script lang="ts">
  import type { Classed } from "../runtime/props"
  import Background from "./Background.svelte"
  import { RIBBONS, type RibbonsProps } from "./ribbons"

  let props: Classed<RibbonsProps> = $props()
</script>

<Background spec={RIBBONS} {props} />
