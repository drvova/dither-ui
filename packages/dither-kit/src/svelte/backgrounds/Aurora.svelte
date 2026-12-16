<script lang="ts">
  import type { Classed } from "../runtime/props"
  import Background from "./Background.svelte"
  import { AURORA, type AuroraProps } from "./aurora"

  let props: Classed<AuroraProps> = $props()
</script>

<Background spec={AURORA} {props} />
