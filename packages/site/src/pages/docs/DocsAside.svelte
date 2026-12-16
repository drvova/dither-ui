<!--
  The rail right of the content (xl and up): "On this page", the parts of
  the section the page shows (read from its DOM: its heading, each gallery
  heading, its props table), each a key that scrolls to it, and the
  section's Share.
-->
<script lang="ts">
  import { onMount } from "svelte"
  import OnThisPage from "./OnThisPage.svelte"
  import SectionShare from "./SectionShare.svelte"
  import { goTo, partsOf, type PagePart } from "./nav"

  /** The section the page shows, and whether it is one (the docs' front
   * shares nothing of its own). */
  let { shown, share }: { shown: string; share: boolean } = $props()

  let parts = $state<PagePart[]>([])
  onMount(() => {
    // the section is in the page by now; a deferred one arrives after
    const read = () => (parts = partsOf(shown)).length > 0
    if (read() || typeof MutationObserver === "undefined") return
    const arrivals = new MutationObserver(() => read() && arrivals.disconnect())
    arrivals.observe(document.body, { childList: true, subtree: true })
    return () => arrivals.disconnect()
  })
</script>

<div
  >{#if parts.length}<OnThisPage {parts} onGo={goTo} />{/if}{#if share}<SectionShare id={shown} />{/if}</div
>
