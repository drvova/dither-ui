<script lang="ts">
  import type { Classed } from "../runtime/props"
  import Background from "./Background.svelte"
  import { FLOATING_LINES, type FloatingLinesProps } from "./floating-lines"

  let props: Classed<FloatingLinesProps> = $props()
</script>

<Background spec={FLOATING_LINES} {props} />
