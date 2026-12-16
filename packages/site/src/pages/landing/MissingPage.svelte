<!-- The page an unknown address lands on, in the landing's print (its
  ground, its header, its keys): the mascot, lost but cheerful, a line that
  rises as the landing's do, why it happened, and the ways back. The pointer
  prints over the whole ground, so even a dead end answers the hand. It is
  never indexed: a crawler that follows a stale link keeps nothing. -->
<script lang="ts" module>
  const HEADLINE = "This page did not print."
</script>

<script lang="ts">
  import { onMount } from "svelte"
  import { DitherHeatTrail } from "@dither-ui/kit"
  import PageHead from "@/pages/docs/PageHead.svelte"
  import { routePath } from "@/shared/lib/routes"
  import "@/shared/fonts/display.css"
  import Mascot from "@/shared/ui/Mascot.svelte"
  import SiteHeader from "@/widgets/site-header/SiteHeader.svelte"
  import "./chapters.css"
  import { TRAIL } from "./plate"
  import { wordsOf } from "./rise"
  import RiseWords from "./RiseWords.svelte"
  import "./MissingPage.css"

  onMount(() => {
    // Always dark, as the landing is (see LandingPage).
    document.documentElement.classList.add("dark")
  })
</script>

<PageHead page="missing" />
<!-- Never indexed while it stands: the tag is the page's own, rendered with
  it, and goes with it. The landing's ground, obsidian, in either theme. -->
<svelte:head><meta name="theme-color" content="#101214" /><meta name="robots" content="noindex" /></svelte:head>

<div class="missing-page-scope landing flex min-h-dvh flex-col bg-background text-foreground antialiased"
  ><SiteHeader current="landing" /><main id="main" tabindex="-1" class="lost outline-none"
    ><DitherHeatTrail class="lost-trail" {...TRAIL} cell={4} /><div
      class="lost-in rise-open"
      style:--rise-words={wordsOf(HEADLINE)}
      ><Mascot data-rise size={88} alive class="lost-mascot" /><h1 class="lost-h"><RiseWords text={HEADLINE} /></h1><p
        data-rise
        class="sec-lede"
        style:--rise-n={1}
      >
        The link may be old, or the cell it pointed at was never there.
        <span class="lede-key">Everything else is where you left it.</span>
      </p><div data-rise class="lost-keys" style:--rise-n={2}
        ><a href={routePath("/")} class="nav-a key-chrome primary">Back to the start</a><a
          href={routePath("/docs")}
          class="key">Read the docs</a
        ><a href={routePath("/studio")} class="key">Open the studio</a></div
      ></div
    ></main
  ></div
>
