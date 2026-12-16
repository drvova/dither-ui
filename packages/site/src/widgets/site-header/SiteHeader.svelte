<!-- The site's header, one for every page that reads (the landing, the docs):
  a capsule on the raised ground floating over the page, centred, lifted by
  its shadow alone; the brand, the site's links (GitHub under its mark), a
  page's own tools (`tools`: the docs' search and sections key) and the
  chrome "Open studio" key. Under lg the links the capsule has no room for
  live in the menu (`menu.ts`): its key, the sheet's bands in miniature,
  opens them as a bottom sheet of tone steps that slides up on the glide
  and back down when it is closed (`site-header.css`: the phase is a class
  of the dialog, the motion its keyframes; no script moves it). Sticky is
  positioned, and z-40 keeps it over a page's main, which isolates its art. -->
<script lang="ts" module>
  import { routePath } from "@/shared/lib/routes"
  import type { MenuLinkId } from "./menu"

  const home = routePath("/")
  const MENU_ID = "site-menu"

  /** Where each link goes on this site. */
  const HREF: Record<MenuLinkId, string> = {
    components: `${home}#examples`,
    docs: routePath("/docs"),
    agents: `${home}#ask`,
    github: "https://github.com/drvova/dither-ui",
  }
  const STUDIO = routePath("/studio")
  const SHOWN = { md: "hidden md:inline-flex", lg: "hidden lg:inline-flex" } as const
  const external = (id: MenuLinkId) => id === "github"
</script>

<script lang="ts">
  import { flushSync, onMount } from "svelte"
  import { coverPage } from "@dither-ui/kit/engine/cover.ts"
  import { pixelPrefersReducedMotion } from "@dither-ui/kit/engine/pixel.ts"
  import BrandMark from "@/shared/ui/BrandMark.svelte"
  import Mascot from "@/shared/ui/Mascot.svelte"
  import ToolMark from "@/shared/ui/ToolMark.svelte"
  import {
    BAND_INK,
    CLOSE_CELLS,
    MENU_LINKS,
    MENU_WIDE,
    type MenuPhase,
    SHEET_HEAD_FOOT,
    SHEET_OUT,
    STUDIO_FILL,
    STUDIO_LINK,
    bandFill,
    seamStyle,
  } from "./menu"
  import type { SiteHeaderProps } from "./props"
  import "./site-header.css"

  let { current, tools }: SiteHeaderProps = $props()
  const isCurrent = (id: MenuLinkId) => id === current

  // The menu: a native modal dialog (focus held inside, Escape closes, the
  // page inert under it), the page holding still while it is open. Its
  // sheet slides up as the phase turns open and back down as it turns
  // leaving (`site-header.css`), shutting when that slide has played (at
  // once under reduced motion, where nothing slides).
  let phase = $state<MenuPhase>("shut")
  let sheet = $state<HTMLDialogElement>()
  let key = $state<HTMLButtonElement>()
  const lock = (on: boolean) => {
    document.documentElement.style.overflow = on ? "hidden" : ""
  }
  function show() {
    // The sheet's head stands before the dialog opens, so the dialog's own
    // focusing finds its close key (`autofocus`), the sheet's first stop.
    flushSync(() => (phase = "open"))
    lock(true)
    if (!sheet?.open) sheet?.showModal?.()
    // The sheet covers the page: the kit's loops under it hold their frame.
    coverPage(sheet ?? null)
  }
  /** Shut at once: a link taken (the page is moving on), the window grown. */
  function shut() {
    if (phase === "shut") return
    phase = "shut"
    coverPage(null)
    lock(false)
    if (sheet?.open) sheet.close()
    key?.focus()
  }
  /** Shut as it came: the sheet slides back down, then shuts. */
  function leave() {
    if (phase !== "open") return
    if (pixelPrefersReducedMotion()) return shut()
    phase = "leaving"
    // The page wakes as the sheet slides off it.
    coverPage(null)
  }
  // The slide down has played: the menu shuts.
  function onSlid(e: AnimationEvent) {
    if (e.animationName === SHEET_OUT && phase === "leaving") shut()
  }
  // Escape asks the dialog to cancel: it leaves the same way the close key does.
  function onCancel(e: Event) {
    e.preventDefault()
    leave()
  }
  // A tap on the page above the sheet (the dialog's own clear ground) closes it.
  function onDialogClick(e: MouseEvent) {
    if (e.target === sheet) leave()
  }

  // From lg the capsule holds every link: a menu left open by a rotation closes.
  onMount(() => {
    const wide = typeof matchMedia === "function" ? matchMedia(`(min-width: ${MENU_WIDE}px)`) : null
    const onWide = (e: MediaQueryListEvent) => e.matches && shut()
    wide?.addEventListener("change", onWide)
    return () => {
      wide?.removeEventListener("change", onWide)
      if (phase !== "shut") {
        lock(false)
        coverPage(null)
      }
    }
  })
</script>

<header class="site-head sticky top-0 z-40"
  ><div class="site-capsule text-xs"
    ><a href={home} class="flex h-8 items-center gap-2.5 whitespace-nowrap pl-2"
      ><BrandMark size={13} /><span class="max-[359px]:sr-only">dither-ui</span><Mascot
        size={16}
        alive
        class="max-[479px]:hidden"
      /></a
    ><nav class="site-nav flex items-center text-muted-foreground" aria-label="Site"
      >{#each MENU_LINKS as l (l.id)}<a
          href={HREF[l.id]}
          class={["nav-a", SHOWN[l.from], isCurrent(l.id) && "text-foreground"]}
          aria-current={isCurrent(l.id) ? "page" : undefined}
          target={external(l.id) ? "_blank" : undefined}
          rel={external(l.id) ? "noreferrer" : undefined}
          >{#if external(l.id)}<ToolMark id="github" size={13} />{/if}{l.label}{#if external(l.id)}<span
              class="sr-only">{" (opens in a new tab)"}</span
            >{/if}</a
        >{/each}</nav
    ><div class="flex items-center gap-1"
      >{@render tools?.()}<a href={STUDIO} class="nav-a key-chrome studio-key hidden md:inline-flex"
        >{STUDIO_LINK.label}</a
      ><button
        bind:this={key}
        type="button"
        class="nav-a menu-key lg:hidden"
        aria-haspopup="dialog"
        aria-expanded={phase === "open"}
        aria-controls={MENU_ID}
        onclick={show}
        ><span class="menu-chip" aria-hidden="true"
          >{#each BAND_INK as _, i (i)}<span style:background={bandFill(i)}></span>{/each}<span
            style:background={STUDIO_FILL}
          ></span></span
        ><span class="max-[359px]:sr-only">Menu</span></button
      ></div
    ></div
  ></header
><!-- The phase stands on the dialog. The sheet is the dialog's foot; above
  it the dialog is clear, the page held still under it. --><!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions --><dialog
  id={MENU_ID}
  bind:this={sheet}
  class="site-menu"
  aria-label="Site menu"
  data-phase={phase === "shut" ? undefined : phase}
  oncancel={onCancel}
  onclose={shut}
  onclick={onDialogClick}
  >{#if phase !== "shut"}<div class="menu-sheet" onanimationend={onSlid}
      ><!-- The head: what it is and the close key, clear of the first
        band's seam. --><div class="menu-grab" style:padding-bottom={`${SHEET_HEAD_FOOT}px`}
        ><span class="sheet-title">Menu</span><!-- svelte-ignore a11y_autofocus --><button
          type="button"
          class="nav-a menu-key menu-close"
          aria-label="Close menu"
          autofocus
          onclick={leave}><BrandMark cells={CLOSE_CELLS} size={14} /><span aria-hidden="true">Close</span></button
        ></div
      ><nav class="menu-bands" aria-label="Site"
        >{#each MENU_LINKS as l, i (l.id)}<a
            href={HREF[l.id]}
            class="menu-band"
            style:background={bandFill(i)}
            aria-current={isCurrent(l.id) ? "page" : undefined}
            target={external(l.id) ? "_blank" : undefined}
            rel={external(l.id) ? "noreferrer" : undefined}
            onclick={shut}
            ><span class="menu-seam" style={seamStyle(bandFill(i))} aria-hidden="true"></span><span class="menu-name"
              >{#if external(l.id)}<ToolMark id="github" size={18} />{/if}{l.label}{#if external(l.id)}<span
                  class="sr-only">{" (opens in a new tab)"}</span
                >{/if}</span
            ><span class="menu-note">{l.note}</span></a
          >{/each}<a href={STUDIO} class="menu-band" style:background={STUDIO_FILL} onclick={shut}
          ><span class="menu-seam" style={seamStyle(STUDIO_FILL)} aria-hidden="true"></span><span class="menu-name"
            >{STUDIO_LINK.label}</span
          ><span class="menu-note">{STUDIO_LINK.note}</span></a
        ></nav
      ></div
    >{/if}</dialog
>
