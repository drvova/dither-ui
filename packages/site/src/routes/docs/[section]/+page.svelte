<script lang="ts">
  // One docs section, a page of its own.
  import DocsPage from "@/pages/docs/DocsPage.svelte"

  let { data } = $props()
</script>

<DocsPage section={data.section} pack={data.pack} />
