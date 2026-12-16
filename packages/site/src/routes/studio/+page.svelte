<script lang="ts">
  // The Studio, and what only its page carries: its head, the app's
  // manifest and iOS's app tags (the install surface's own table; the icons
  // are the shell's), the browser chrome's colour in the theme the reader
  // picked, and the service worker's registration.
  import { onMount } from "svelte"
  import { APP_HEAD, STUDIO_GROUND } from "@/app/install-files"
  import { registerOffline } from "@/app/offline"
  import PageHead from "@/pages/docs/PageHead.svelte"
  import StudioPage from "@/pages/studio/StudioPage.svelte"
  import { appPathname, assetPath } from "@/shared/lib/routes"
  import { whenLoaded } from "@/shared/lib/theme"

  // The browser's own chrome wears the page's ground in the theme the
  // reader picked: the Studio's dark ground until the page has painted,
  // then the ground as computed, read again whenever the theme turns (the
  // root's class is the theme).
  let ground = $state(STUDIO_GROUND)
  onMount(() => {
    const tint = () => (ground = getComputedStyle(document.body).backgroundColor || STUDIO_GROUND)
    const turned = new MutationObserver(tint)
    turned.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] })
    // Once the page has loaded, styles are clean and the read free.
    whenLoaded(tint)
    // The Studio is an app too: installed or not, it opens offline.
    registerOffline(assetPath("/"), appPathname())
    return () => turned.disconnect()
  })
</script>

<PageHead page="studio" />
<svelte:head>
  <meta name="theme-color" content={ground} />
  {#each APP_HEAD as t (t.attrs.name ?? t.attrs.rel)}
    {#if t.tag === "link"}
      <link {...t.attrs} href={assetPath(t.attrs.href)} />
    {:else}
      <meta name={t.attrs.name} content={t.attrs.content} />
    {/if}
  {/each}
</svelte:head>
<StudioPage />
