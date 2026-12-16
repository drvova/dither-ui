<!--
  A demo's card: its Preview and Code tabs, the workbench over the preview
  (Inspect) and the source panel under Code (the example, the kit files
  behind it, tokens and prompt.md; edit, Run, zip). The heavy demo mounts
  as the card nears the view; the workbench and the source panel load on
  first use, so the page's ~300 cards share chunks only a reader who opens
  them pays for.
-->
<script lang="ts">
  import { onMount } from "svelte"
  import { IconSprite } from "@dither-ui/kit"
  import { INSTALL } from "@/pages/docs/install"
  import { restoreStyling, setStyling, STYLING_LABELS, STYLINGS } from "@/shared/lib/restyle"
  import { routePath } from "@/shared/lib/routes"
  import { play } from "@/shared/lib/sound"
  import { chosenStyling } from "@/shared/lib/styling-choice"
  import type { SourceContext } from "@/widgets/source"
  import type { RunResult } from "@/widgets/source/model/run"
  import { demoFit, sectionKit } from "./context"
  import type { DemoCardProps } from "./props"
  import { docsFiles } from "./snippet"
  import "./DemoCard.css"

  let { code, fit, children }: DemoCardProps = $props()

  const familyFit = demoFit()
  // the section's add line names the kit components this card's code uses
  const leave = sectionKit()?.code(() => code)
  const fitted = $derived(fit ?? familyFit)
  let tab = $state<"preview" | "code">("preview")
  let root: HTMLDivElement | undefined = $state()
  let host: HTMLDivElement | undefined = $state()
  let content: HTMLDivElement | undefined = $state()
  let toggle: HTMLButtonElement | undefined = $state()
  const styling = $derived(chosenStyling())

  // Chips are machined segments in a track; the picked one wears the site's
  // pressed state.
  const chipClass = (active: boolean) =>
    active ? "min-h-6 px-2.5 py-0.5 ring-on" : "min-h-6 px-2.5 py-0.5 text-muted-foreground hover:text-foreground"

  function chip(apply: () => void, already: boolean) {
    if (!already) play("tap")
    apply()
  }

  // Mount the heavy slot (canvases, charts, whole demo trees) only as the card
  // approaches the viewport — and latch: once revealed it stays, so interaction
  // state inside a demo never resets on scroll. Falls back to always-on without
  // IntersectionObserver (jsdom included), so tests and ancient engines mount
  // at once. The preview frame keeps min-h-[280px], so the box exists
  // from first paint and below-fold growth never shifts visible content.
  let revealed = $state(false)

  // A run's stylesheet, one per card.
  let sheet: HTMLStyleElement | null = null

  onMount(() => {
    // the reader's own styling system, read once in a browser
    restoreStyling()
    let io: IntersectionObserver | null = null
    if (typeof IntersectionObserver === "undefined" || !host) revealed = true
    else {
      io = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            revealed = true
            io?.disconnect()
            io = null
          }
        },
        { rootMargin: "600px" },
      )
      io.observe(host)
    }
    return () => {
      io?.disconnect()
      sheet?.remove()
      leave?.()
    }
  })

  // Where this card sits — its section, its place among the section's cards,
  // the section's title and line — names its saved workspace, its files and
  // the brief an agent receives.
  let where = $state<SourceContext>({ section: "", n: 1, title: "", description: "", url: "", install: INSTALL })

  function locate() {
    if (!root) return
    const section = root.closest("section[id]")
    const id = section?.id ?? "docs"
    const cards = section ? [...section.querySelectorAll("[data-demo-card]")] : [root]
    const n = cards.indexOf(root) + 1
    const name = section?.querySelector("h2")?.textContent?.trim() || id
    const line = [...(section?.querySelectorAll("p") ?? [])].find((p) => !p.closest("[data-demo-card]"))
    where = {
      section: id,
      n,
      title: `${name}${cards.length > 1 ? `, preview ${n}` : ""}`,
      description: line?.textContent?.replace(/\s+/g, " ").trim() ?? "",
      url: `${location.origin}${routePath(`/docs/${id}`)}`,
      install: INSTALL,
    }
  }

  // The workbench (Inspect): Kobra's component inspector and its tray of
  // tools over this preview — see widgets/workbench.
  let inspecting = $state(false)

  function inspect(on: boolean) {
    if (on) locate()
    play(on ? "on" : "off")
    inspecting = on
  }

  function exit() {
    play("off")
    inspecting = false
    queueMicrotask(() => toggle?.focus())
  }

  // The source (Code): the example and the kit files behind it as tabs —
  // see widgets/source. The panel mounts on first open and then stays, so
  // edits survive a trip to the Preview tab.
  let opened = $state(false)

  function show(next: "preview" | "code") {
    if (next === tab) return
    play("tap")
    tab = next
    if (next !== "code") return
    inspecting = false
    if (!opened) locate()
    opened = true
  }

  // A run replaces the demo with the compiled files until it is restored; the
  // frame then shows in both tabs, above the source like Kobra's.
  let ran = $state<RunResult | null>(null)

  function onRun(result: RunResult) {
    sheet?.remove()
    sheet = null
    if (result.css) {
      sheet = document.createElement("style")
      sheet.dataset.run = where.section
      sheet.textContent = result.css
      document.head.append(sheet)
    }
    ran = result
  }

  function restore() {
    play("tap")
    sheet?.remove()
    sheet = null
    ran = null
  }

  const runAttrs = $derived(ran ? { [ran.attribute]: "" } : {})
  const loadWorkbench = () => import("@/widgets/workbench/Workbench.svelte")
  const loadSource = () => import("@/widgets/source/SourcePanel.svelte")
  const loadRun = () => import("@/widgets/source/RunView.svelte")
</script>

{#snippet demo()}{#if ran}{#key ran}{#await loadRun() then { default: RunView }}<RunView
          component={ran.component}
        />{/await}{/key}{:else}{@render children?.()}{/if}{/snippet}<div
  bind:this={root}
  class="demo-card-scope mt-6"
  data-demo-card
  ><!-- The tabs, and their chips beside them; on a phone the Code tab's
    chips drop under the tabs instead of running off the card. --><div
    class="flex flex-wrap items-center justify-between gap-x-3 text-[12px]"
    ><div class="track mb-2" role="tablist"
      ><button
        type="button"
        role="tab"
        aria-selected={tab === "preview"}
        class="h-7 px-3.5 transition-colors {tab === 'preview' ? 'ring-on' : 'text-muted-foreground hover:text-foreground'}"
        onclick={() => show("preview")}>Preview</button
      ><button
        type="button"
        role="tab"
        aria-selected={tab === "code"}
        class="h-7 px-3.5 transition-colors {tab === 'code' ? 'ring-on' : 'text-muted-foreground hover:text-foreground'}"
        onclick={() => show("code")}>Code</button
      ></div
    >{#if tab === "code"}<div class="flex flex-wrap justify-end gap-x-3 gap-y-1 pb-2 text-[11px]"
        ><!-- The same snippet in the reader's styling system: Tailwind as
          authored, or a stylesheet or CSS Modules. --><div class="track" role="group" aria-label="Styling"
          >{#each STYLINGS as s (s)}<button
              aria-pressed={styling === s}
              class={chipClass(styling === s)}
              onclick={() => chip(() => setStyling(s), styling === s)}>{STYLING_LABELS[s]}</button
            >{/each}</div
        ></div
      >{:else}<div class="track mb-2 text-[11px]"
        ><button
          bind:this={toggle}
          type="button"
          aria-pressed={inspecting}
          class="flex items-center gap-1.5 {chipClass(inspecting)}"
          title="The workbench: inspect, measure, annotate, capture"
          onclick={() => inspect(!inspecting)}
          ><svg viewBox="0 0 12 12" class="size-3" fill="none" stroke="currentColor" aria-hidden="true"
            ><path d="M1 4V1h3M8 1h3v3M11 8v3H8M4 11H1V8M6 4v4M4 6h4" /></svg
          >Inspect</button
        ></div
      >{/if}</div
  >{#if ran}<div class="mt-3 flex items-center justify-between gap-3 text-[11px] text-muted-foreground"
      ><span class="micro">Running your files</span><button
        type="button"
        class="nav-pill flex min-h-6 items-center px-3 text-foreground"
        onclick={restore}>Restore the demo</button
      ></div
    >{/if}<!-- svelte-ignore a11y_no_noninteractive_tabindex --><div
    bind:this={host}
    {...runAttrs}
    class="demo-well rim relative mt-3 flex min-h-[280px] items-center justify-center border {fitted === 'bleed'
      ? 'bleed pb-6'
      : 'p-4 sm:p-10'} {inspecting ? 'data-[tray=bottom]:pb-16 data-[tray=top]:pt-16' : ''}"
    style:display={tab === "preview" || ran ? undefined : "none"}
    tabindex={inspecting ? 0 : undefined}
    role={inspecting ? "group" : undefined}
    aria-label={inspecting ? "Preview, with the workbench" : undefined}
    ><div bind:this={content} class="w-full"
      ><!-- the demo draws its own glyphs: a capture renders this DOM to an
        image, which cannot fetch the site's sprite --><IconSprite value={null}
        >{#if ran || revealed}{@render demo()}{:else}<!-- Quiet frame while the demo waits for its turn: a fast
            flick can outrun the observer, and an empty bordered box reads as
            broken. --><div
            class="flex h-40 animate-pulse items-center justify-center rounded-md bg-card/40 motion-reduce:animate-none"
            aria-hidden="true"
            ><span class="text-[11px] text-muted-foreground">preview</span></div
          >{/if}</IconSprite
      ></div
    ></div
  >{#if inspecting && tab === "preview" && host && content && root}<IconSprite value={null}
      >{#await loadWorkbench() then { default: Workbench }}<Workbench
          {host}
          {content}
          card={root}
          benchKey="{where.section}:{where.n}"
          section={where.section}
          title="{where.title} (dither-ui docs)"
          url={where.url}
          render={demo}
          onExit={exit}
        />{/await}</IconSprite
    >{/if}<!-- The source mounts when its tab is first opened (mounted with the
    page, every one of its ~150 hidden code blocks rendered at initial mount)
    and stays, so edits survive the Preview tab. -->{#if opened}<div
      class="mt-3"
      style:display={tab === "code" ? undefined : "none"}
      >{#await loadSource() then { default: SourcePanel }}<SourcePanel
          {code}
          translate={docsFiles}
          {styling}
          context={where}
          {onRun}
        />{/await}</div
    >{/if}</div
>
