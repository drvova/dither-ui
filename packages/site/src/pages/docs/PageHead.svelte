<script lang="ts">
  // A page's head, written from the one table (`heads.ts`) by the one
  // writer of a head tag (`tagHtml`); the root's `data-page` marker is the
  // shell's, in the bytes (`app/shell.ts`).
  import type { RouteName } from "@/shared/config/titles"
  import { pageTags } from "./heads"
  import { tagHtml } from "./share-cards"

  let { page, section }: { page: RouteName; section?: string } = $props()
</script>

<svelte:head>{@html pageTags(page, section).map(tagHtml).join("")}</svelte:head>
