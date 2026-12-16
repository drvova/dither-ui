<!-- The site header carrying a page's tools (`tools`), for the specs. -->
<script lang="ts">
  import SiteHeader from "@/widgets/site-header/SiteHeader.svelte"
</script>

<SiteHeader current="docs"
  >{#snippet tools()}<button type="button" aria-label="Search docs"></button>{/snippet}</SiteHeader
>
