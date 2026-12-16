<script lang="ts">
  import type { Classed } from "../runtime/props"
  import Background from "./Background.svelte"
  import { PRISMATIC_BURST, type PrismaticBurstProps } from "./prismatic-burst"

  let props: Classed<PrismaticBurstProps> = $props()
</script>

<Background spec={PRISMATIC_BURST} {props} />
