<script lang="ts">
  // The docs' front, over the first section.
  import DocsPage from "@/pages/docs/DocsPage.svelte"

  let { data } = $props()
</script>

<DocsPage section={data.section} pack={data.pack} />
