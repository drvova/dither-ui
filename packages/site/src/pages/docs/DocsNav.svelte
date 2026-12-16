<!--
  The docs' section list, grouped under the families' glyphs: the sidebar
  rail at lg, the sections sheet under it. Given the parts of the section in
  view, the sheet lists them under its link (the first is the section's own
  heading, which the link already is).
-->
<script lang="ts">
  import { untrack } from "svelte"
  import { DitherIcon } from "@dither-ui/kit"
  import { pixelPrefersReducedMotion } from "@dither-ui/kit/engine/pixel.ts"
  import { GROUPS } from "@/pages/docs/groups"
  import { bandFill, seamStyle } from "@/widgets/site-header"
  import { docsUrl, GROUP_ICON, groupTitleOf, NAV_LINK, NAV_PLACE, type NavPlace, type PagePart } from "./nav"
  import "./DocsNav.css"

  type DocsNavProps = {
    activeId: string
    variant: NavPlace
    parts?: PagePart[]
    /** A link taken: its page loads (each section is a page of its own). */
    onGo?: (id: string) => void
    onPart?: (el: HTMLElement) => void
  }

  let { activeId, variant, parts = [], onGo, onPart }: DocsNavProps = $props()

  // The rail keeps the section in view in its own view: when the current link
  // leaves the rail's middle band it scrolls the rail (never the page) to put
  // it in the middle, at once on the first (a deep link), smoothly after.
  let root: HTMLDivElement | undefined = $state()
  let placed = false
  /** The nearest ancestor that scrolls on its own: the rail's aside. */
  const scroller = (el: HTMLElement | undefined) => {
    for (let n = el?.parentElement; n; n = n.parentElement) {
      const y = getComputedStyle(n).overflowY
      if (y === "auto" || y === "scroll") return n
    }
    return null
  }
  // svelte-ignore state_referenced_locally
  let lastActive = activeId
  $effect(() => {
    const id = activeId
    if (id === lastActive) return
    lastActive = id
    if (variant !== "rail") return
    // once the link's group has opened
    queueMicrotask(() => {
      const rail = scroller(root)
      const link = root?.querySelector<HTMLElement>("a[aria-current]")
      if (!rail || !link) return
      const box = rail.getBoundingClientRect()
      const at = link.getBoundingClientRect()
      const margin = box.height * 0.2
      if (at.top >= box.top + margin && at.bottom <= box.bottom - margin) return
      const smooth = placed && !pixelPrefersReducedMotion()
      rail.scrollTo({ top: rail.scrollTop + at.top - box.top - box.height / 2, behavior: smooth ? "smooth" : "auto" })
      placed = true
    })
  })

  // Groups fold: the one holding the current section opens itself, the
  // reader opens or closes the rest; a folded group's links stay in the DOM
  // (hidden), so the list is whole for find-in-page and the crawler. The
  // group of the section the page opens on is read with the render, so a
  // server's page has it open.
  // svelte-ignore state_referenced_locally
  const first = groupTitleOf(activeId)
  let folds = $state(new Set<string>(first ? [first] : []))
  // moving to a section opens its group, and only that: the reader's own
  // folds, the current group's among them, stay as the reader left them
  $effect(() => {
    const g = groupTitleOf(activeId)
    untrack(() => {
      if (g && !folds.has(g)) folds = new Set([...folds, g])
    })
  })
  function fold(title: string) {
    const next = new Set(folds)
    if (next.has(title)) next.delete(title)
    else next.add(title)
    folds = next
  }
  /** A group's band in the sheet: its fill, one step per group down the list. */
  const band = (i: number) => (variant === "sheet" ? bandFill(i, GROUPS.length) : undefined)
  const listId = (title: string) => `docs-${variant}-${title.toLowerCase().replace(/\W+/g, "-")}`
</script>

<div bind:this={root} class="docs-nav grid gap-3 {NAV_PLACE[variant].top}" data-place={variant}
  >{#each GROUPS as grp, gi (grp.title)}<div class="nav-grp" style:background={band(gi)}
      >{#if band(gi)}<span class="menu-seam" style={seamStyle(band(gi)!)} aria-hidden="true"></span>{/if}<button
        type="button"
        class="nav-head sticky top-0 z-10 flex min-h-7 w-full items-center gap-2 py-1.5 text-left text-[11px] font-medium text-foreground {NAV_PLACE[
          variant
        ].head}"
        style:background={band(gi)}
        data-group={grp.title}
        aria-expanded={folds.has(grp.title)}
        aria-controls={listId(grp.title)}
        onclick={() => fold(grp.title)}
        ><span class="nav-name inline-flex items-center gap-2"
          ><DitherIcon name={GROUP_ICON[grp.title] ?? "Grid"} size={13} strokeWidth={1.5} />{grp.title}</span
        ><span class="nav-count spec ml-auto tabular-nums"
          >{grp.items.length}<span class="nav-unit">{grp.items.length === 1 ? " section" : " sections"}</span></span
        ><DitherIcon
          name="ChevronRight"
          size={12}
          strokeWidth={1.75}
          class="nav-chev text-muted-foreground transition-transform duration-150 motion-reduce:transition-none {folds.has(
            grp.title,
          )
            ? 'rotate-90'
            : ''}"
        /></button
      ><ul
        id={listId(grp.title)}
        class="mt-1 grid gap-0.5 border-l border-border/60"
        style:display={folds.has(grp.title) ? undefined : "none"}
        >{#each grp.items as it (it.id)}<li
            ><a
              href={docsUrl(it.id)}
              aria-current={activeId === it.id ? "true" : undefined}
              class="-ml-px block border-l pl-3 transition-colors {NAV_LINK[variant]} {activeId === it.id
                ? 'border-foreground text-foreground'
                : 'border-transparent text-muted-foreground hover:border-foreground/40 hover:text-foreground'}"
              onclick={() => onGo?.(it.id)}>{it.label}</a
            >{#if activeId === it.id && parts.length > 1}<ul aria-label="On this page" class="grid gap-0.5"
                >{#each parts.slice(1) as p, i (i)}<li
                    ><button
                      type="button"
                      class="block w-full pl-6 text-left text-muted-foreground transition-colors hover:text-foreground {NAV_LINK[
                        variant
                      ]}"
                      onclick={() => onPart?.(p.el)}>{p.label}</button
                    ></li
                  >{/each}</ul
              >{/if}</li
          >{/each}</ul
      ></div
    >{/each}</div
>
