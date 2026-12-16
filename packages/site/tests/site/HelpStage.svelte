<!-- The shortcuts panel beside a field and a select, which keep their keys. -->
<script lang="ts">
  import ShortcutsHelp from "@/features/keyboard/ShortcutsHelp.svelte"
</script>

<input aria-label="field" />
<select aria-label="kind">
  <option>area</option>
</select>
<ShortcutsHelp />
