<!-- Tabs with a panel a value, for the specs: what a reader writes. -->
<script lang="ts">
  import DitherTabPanel from "../../src/surfaces/DitherTabPanel.svelte"
  import DitherTabs from "../../src/surfaces/DitherTabs.svelte"
  import type { DitherTabsProps } from "../../src/surfaces/props"

  let { panels, ...rest }: DitherTabsProps & { panels: string[] } = $props()
</script>

<DitherTabs {...rest}
  >{#each panels as p (p)}<DitherTabPanel value={p}><span>{p}</span></DitherTabPanel>{/each}</DitherTabs
>
