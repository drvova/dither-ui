<!-- The canvas's keys mounted, with the page's when given, beside a field,
     and a select and a menu where asked. -->
<script lang="ts">
  import { type PageKeys, usePanelShortcuts, useShortcuts } from "@/features/keyboard/useShortcuts.svelte"

  let { page, controls = false }: { page?: PageKeys; controls?: boolean } = $props()
  useShortcuts()
  // svelte-ignore state_referenced_locally
  if (page) usePanelShortcuts(page)
</script>

<input aria-label="field" />
{#if controls}
  <select aria-label="kind">
    <option>area</option>
  </select>
  <div role="menu">
    <button role="menuitem">Rename</button>
  </div>
{/if}
