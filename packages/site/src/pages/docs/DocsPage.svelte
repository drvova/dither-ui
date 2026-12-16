<!--
  One section per page: the URL names the section (`/docs/<id>`), the page
  shows that section alone, and the sidebar, search, the sheet and the
  pager are links to another's page (back and forward walk them). `/docs`
  itself opens on the first section.
-->
<script lang="ts">
  import type { Component } from "svelte"
  import { groupOf, neighbours, SECTION_IDS } from "@/pages/docs/pages"
  import { docsMeta } from "@/pages/docs/seo"
  import AdSlot from "@/shared/ui/AdSlot.svelte"
  import ToolMark from "@/shared/ui/ToolMark.svelte"
  import { routePath } from "@/shared/lib/routes"
  import { version } from "../../../package.json"
  import DocsAside from "./DocsAside.svelte"
  import DocsHeader from "./DocsHeader.svelte"
  import DocsNav from "./DocsNav.svelte"
  import DocsPack from "./DocsPack.svelte"
  import DocsSwitches from "./DocsSwitches.svelte"
  import { DOCS_GROUND, docsUrl } from "./nav"
  import PageHead from "./PageHead.svelte"
  import "@/shared/fonts/display.css"
  import "./DocsPage.css"

  /** The section this page shows (its route's), or "" for the docs' front,
   * which opens on the first section; and the pack it is in. */
  let { section, pack }: { section: string; pack: Component | undefined } = $props()

  const shown = $derived(section || SECTION_IDS[0] || "")
  /* Per-section search metadata: title, canonical, description and
     breadcrumb structured data, rendered with the page. `docsMeta("")`
     falls back to the generic /docs metadata. */
  const meta = $derived(docsMeta(section))
  const near = $derived(neighbours(shown))
  const crumbGroup = $derived(groupOf(shown))
</script>

<PageHead page="docs" section={meta.id} /><!-- the page's ground, in the theme the reader picked (the switches
  tint it as the theme turns) --><svelte:head><meta name="theme-color" content={DOCS_GROUND} /></svelte:head><div
  class="docs-root min-h-dvh bg-background font-mono text-foreground antialiased"
  ><!-- The site's header, the landing's own: the docs add search and, under
    lg, the key that opens the sections sheet. --><DocsHeader {shown} /><div
    class="mx-auto flex w-full max-w-6xl px-4 sm:px-6"
    ><!-- Sidebar --><aside
      class="sticky top-16 hidden h-[calc(100dvh-4rem)] w-52 shrink-0 overflow-y-auto pr-8 pb-10 lg:block"
      aria-label="Sections"
      ><nav aria-label="Docs sections"><DocsNav activeId={shown} variant="rail" /></nav><AdSlot /></aside
    ><!-- Content --><main class="min-w-0 flex-1 pb-24 lg:pl-10"
      ><!-- The page's row: where the reader is (the docs, then the section's
        group), and the switches that act on the whole page, what its code is
        written in, its sounds and its theme. --><div
        class="mt-10 flex max-w-2xl flex-wrap items-center justify-between gap-x-4 gap-y-3"
        >{#if crumbGroup}<nav aria-label="Breadcrumb" class="text-[11px] text-muted-foreground"
            ><ol class="flex flex-wrap items-center gap-1.5"
              ><li
                ><a
                  href={docsUrl(SECTION_IDS[0] ?? "")}
                  class="-my-1 inline-flex min-h-6 items-center transition-colors hover:text-foreground">Docs</a
                ></li
              ><li aria-hidden="true">/</li><li
                ><a
                  href={docsUrl(crumbGroup.items[0]?.id ?? "")}
                  class="-my-1 inline-flex min-h-6 items-center transition-colors hover:text-foreground"
                  aria-current={crumbGroup.items[0]?.id === shown ? "page" : undefined}>{crumbGroup.title}</a
                ></li
              ></ol
            ></nav
          >{/if}<DocsSwitches /></div
      >{#if pack}<DocsPack {pack} {shown} front={!section} />{/if}<!-- The book's turn: the sections either
        side, in the sidebar's order. --><nav
        aria-label="Previous and next sections"
        class="mt-16 mb-6 grid max-w-2xl gap-3 sm:grid-cols-2"
        >{#if near.prev}<a
            href={docsUrl(near.prev.id)}
            class="group rounded-xl border border-border/60 px-4 py-3 transition-colors hover:border-foreground/40"
            ><span class="block text-[11px] text-muted-foreground">Previous, {near.prev.group}</span><span
              class="mt-1 block text-[14px] text-foreground">{near.prev.label}</span
            ></a
          >{/if}{#if near.next}<a
            href={docsUrl(near.next.id)}
            class="group rounded-xl border border-border/60 px-4 py-3 text-right transition-colors hover:border-foreground/40 sm:col-start-2"
            ><span class="block text-[11px] text-muted-foreground">Next, {near.next.group}</span><span
              class="mt-1 block text-[14px] text-foreground">{near.next.label}</span
            ></a
          >{/if}</nav
      ></main
    ><aside
      class="sticky top-16 hidden h-[calc(100dvh-4rem)] w-40 shrink-0 overflow-y-auto py-10 pl-6 xl:block"
      aria-label="This section"><DocsAside {shown} share={!!(section && meta.id)} /></aside
    ></div
  ><!-- Footer --><footer class="border-t border-border/60"
    ><div
      class="mx-auto flex min-h-16 w-full max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-3 text-[11px] text-muted-foreground sm:px-6"
      ><a href={routePath("/")} class="-my-1 py-1 transition-colors hover:text-foreground">dither-ui.com</a><div
        class="flex items-center gap-4"
        ><a
          href="https://github.com/drvova/dither-ui"
          target="_blank"
          rel="noreferrer"
          class="-my-1 flex items-center gap-1.5 py-1 transition-colors hover:text-foreground"
          ><ToolMark id="github" size={12} />GitHub<span class="sr-only">{" (opens in a new tab)"}</span></a
        ><span class="tabular-nums">v{version}</span><span>MIT license</span></div
      ></div
    ></footer
  ></div
>
