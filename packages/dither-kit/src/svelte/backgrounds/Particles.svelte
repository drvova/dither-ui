<script lang="ts">
  import type { Classed } from "../runtime/props"
  import Background from "./Background.svelte"
  import { PARTICLES, type ParticlesProps } from "./particles"

  let props: Classed<ParticlesProps> = $props()
</script>

<Background spec={PARTICLES} {props} />
