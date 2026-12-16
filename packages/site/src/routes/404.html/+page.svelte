<script lang="ts">
  // The page an unknown address lands on, as a static host serves it; the
  // error route renders this same route where a server answers.
  import PageHead from "@/pages/docs/PageHead.svelte"
  import MissingPage from "@/pages/landing/MissingPage.svelte"
</script>

<PageHead page="missing" />
<!-- Never indexed while it stands: the tag is the page's own, rendered with
  it, and goes with it. The landing's ground, obsidian, in either theme. -->
<svelte:head><meta name="theme-color" content="#101214" /><meta name="robots" content="noindex" /></svelte:head>
<MissingPage />
