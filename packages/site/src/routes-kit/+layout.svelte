<script lang="ts">
  // The site's one stylesheet, under every page.
  import "../app.css"
  import type { Snippet } from "svelte"

  let { children }: { children: Snippet } = $props()
</script>

{@render children()}
