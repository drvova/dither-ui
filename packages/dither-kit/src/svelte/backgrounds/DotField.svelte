<script lang="ts">
  import type { Classed } from "../runtime/props"
  import Background from "./Background.svelte"
  import { DOT_FIELD, type DotFieldProps } from "./dot-field"

  let props: Classed<DotFieldProps> = $props()
</script>

<Background spec={DOT_FIELD} {props} />
