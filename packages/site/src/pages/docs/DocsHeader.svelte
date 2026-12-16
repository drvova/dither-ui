<!--
  The site's header on the docs, with the docs' tools in its slot: search
  (the kit's Command palette over the whole IA, ⌘K from anywhere) and,
  under lg, the key that opens the sections sheet. A pick leaves for the
  section's page: each section is a page of its own.
-->
<script lang="ts">
  import { onMount } from "svelte"
  import { DitherCommand, DitherIcon } from "@dither-ui/kit"
  import { GROUPS } from "@/pages/docs/groups"
  import { modKey } from "@/shared/lib/keys"
  import Mascot from "@/shared/ui/Mascot.svelte"
  import SiteHeader from "@/widgets/site-header/SiteHeader.svelte"
  import DocsSheet from "./DocsSheet.svelte"
  import { docsUrl, goTo, partsOf, SHEET_ID, type PagePart } from "./nav"

  /** The section the page shows (the first, on the docs' front). */
  let { shown }: { shown: string } = $props()

  const commandItems = GROUPS.flatMap((g) => g.items.map((it) => ({ value: it.id, label: it.label, group: g.title })))

  let searchOpen = $state(false)
  let sheetOpen = $state(false)
  let parts = $state<PagePart[]>([])
  /* The search hint names the modifier the visitor actually has (read in
     the browser: a server knows no keyboard). */
  let searchKbd = $state(modKey("K", false))
  function searchHotkey(e: KeyboardEvent) {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault()
      searchOpen = !searchOpen
    }
  }
  onMount(() => {
    searchKbd = modKey("K")
    window.addEventListener("keydown", searchHotkey)
    return () => window.removeEventListener("keydown", searchHotkey)
  })
  const go = (id: string) => location.assign(docsUrl(id))
  function openSheet() {
    parts = partsOf(shown)
    sheetOpen = true
  }
  /* A pick closes the sheet first, so the page is free to scroll. */
  function fromSheet(then: () => void) {
    sheetOpen = false
    queueMicrotask(then)
  }
</script>

{#snippet tools()}<button
    type="button"
    class="nav-a gap-1.5 text-muted-foreground"
    aria-label="Search docs"
    onclick={() => (searchOpen = true)}
    ><DitherIcon name="Search" size={12} strokeWidth={1.5} /><span class="max-sm:sr-only">Search</span><kbd
      class="hidden rounded border border-border/60 px-1 text-[10px] md:inline">{searchKbd}</kbd
    ></button
  ><button
    type="button"
    class="flex size-8 items-center justify-center transition-colors hover:text-foreground lg:hidden"
    aria-label="Browse sections"
    aria-haspopup="dialog"
    aria-expanded={sheetOpen}
    aria-controls={SHEET_ID}
    onclick={openSheet}><DitherIcon name="Book" size={15} strokeWidth={1.5} /></button
  >{/snippet}{#snippet empty(scope: { query: string })}<span class="flex flex-col items-center gap-2.5"
    ><Mascot size={30} pose="blink" class="text-foreground" /><span
      >Nothing in the docs is called “{scope.query}”.</span
    ></span
  >{/snippet}<SiteHeader current="docs" {tools} /><DocsSheet
  open={sheetOpen}
  activeId={shown}
  {parts}
  onClose={() => (sheetOpen = false)}
  onGo={() => (sheetOpen = false)}
  onPart={(el) => fromSheet(() => goTo(el))}
/><!-- No section by that name: the mascot blinks at it. --><DitherCommand
  open={searchOpen}
  items={commandItems}
  placeholder="Search docs…"
  onSelect={go}
  onClose={() => (searchOpen = false)}
  {empty}
/>
