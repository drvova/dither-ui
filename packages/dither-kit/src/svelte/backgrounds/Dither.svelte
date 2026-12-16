<script lang="ts">
  import type { Classed } from "../runtime/props"
  import Background from "./Background.svelte"
  import { DITHER, type DitherProps } from "./dither"

  let props: Classed<DitherProps> = $props()
</script>

<Background spec={DITHER} {props} />
