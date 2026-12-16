<script lang="ts">
  // The player's page: one Studio frame on its own, the page a HyperFrames
  // video export carries and the Studio's live preview opens
  // (`/play/#doc=<base64url document>`). The route gives the stage; the
  // player mounts in it once the page is in a browser (`pages/play/main.ts`,
  // the same mount the single-file bundle calls, `build/standalone.ts`).
  import { onMount } from "svelte"
  import { ICON_HEAD } from "@/app/install-files"
  import { mountPlayer } from "@/pages/play/main"
  import { STAGE_ID } from "@/shared/config/player"
  import { assetPath } from "@/shared/lib/routes"

  onMount(() => mountPlayer())
</script>

<svelte:head>
  <title>Player | dither-ui</title>
  <meta
    name="description"
    content="Plays one dither-ui Studio frame on its own: the page a HyperFrames video export carries."
  />
  <meta name="robots" content="noindex, nofollow" />
  <!-- The site's icons, which the shell gives only the pages it knows. -->
  {#each ICON_HEAD as t (t.attrs.href)}
    <link {...t.attrs} href={assetPath(t.attrs.href)} />
  {/each}
</svelte:head>
<!-- The page's name and its one landmark, for a reader the frame says nothing to. -->
<h1 class="sr-only">Studio frame player</h1>
<main id={STAGE_ID} class="grid min-h-screen place-items-center"></main>
