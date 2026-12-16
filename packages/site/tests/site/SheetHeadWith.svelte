<!-- A sheet's head with what the sheet is in its middle, for the specs. -->
<script lang="ts">
  import SheetHead from "@/widgets/site-header/SheetHead.svelte"

  let { onClose }: { onClose: () => void } = $props()
</script>

<SheetHead closeLabel="Close sections" {onClose}><span class="what">Sections</span></SheetHead>
