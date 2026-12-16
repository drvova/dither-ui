<!-- A row's menu inside something that counts its presses. -->
<script lang="ts">
  import RowMenu from "@/pages/studio/ui/RowMenu.svelte"

  let { onOuter }: { onOuter: () => void } = $props()
</script>

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<div onclick={onOuter}>
  <RowMenu label="More" actions={[{ label: "Rename", run() {} }]} />
</div>
