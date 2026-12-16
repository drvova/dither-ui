<script lang="ts">
  import type { Classed } from "../runtime/props"
  import Background from "./Background.svelte"
  import { FAULTY_TERMINAL, type FaultyTerminalProps } from "./faulty-terminal"

  let props: Classed<FaultyTerminalProps> = $props()
</script>

<Background spec={FAULTY_TERMINAL} {props} />
