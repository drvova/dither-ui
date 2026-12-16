<!-- A console with an action in its title bar, for the specs. -->
<script lang="ts">
  import DitherConsole from "../../src/svelte/surfaces/DitherConsole.svelte"
  import type { DitherConsoleProps } from "../../src/svelte/surfaces/props"

  let props: DitherConsoleProps = $props()
</script>

<DitherConsole {...props}>{#snippet actions()}<button type="button">Clear</button>{/snippet}</DitherConsole>
