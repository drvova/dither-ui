<script lang="ts">
  // The landing.
  import PageHead from "@/pages/docs/PageHead.svelte"
  import LandingPage from "@/pages/landing/LandingPage.svelte"
</script>

<PageHead page="landing" />
<!-- the landing's ground, obsidian, in either theme -->
<svelte:head><meta name="theme-color" content="#101214" /></svelte:head>
<LandingPage />
