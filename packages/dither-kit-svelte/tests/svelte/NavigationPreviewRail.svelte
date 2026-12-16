<!-- A preview rail, optionally with a preview of its own, for the specs. -->
<script lang="ts">
  import PreviewRail from "../../src/navigation/PreviewRail.svelte"
  import type { PreviewRailProps } from "../../src/navigation/props"

  let { custom = false, ...rest }: PreviewRailProps & { custom?: boolean } = $props()
</script>

{#snippet own({ item }: { item: { value: string } })}<em>{item.value}</em>{/snippet}
<PreviewRail {...rest} preview={custom ? own : undefined} />
