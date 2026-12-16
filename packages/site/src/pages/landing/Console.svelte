<!-- The hero's console (`console.ts`): the print the kit makes on a screen
  the reader works by key. Over the screen the views (a key each, its hint
  beside its name) and the printer's screen it prints through; under it the
  mascot saying what is on screen and how to work it, then a line that opens
  any docs section by its name. The keys answer only with focus inside the
  console, so a key typed anywhere else stays the reader's (WCAG 2.1.4). The
  model comes as its own part when it is first asked for; the docs' section
  list (`#dither-sections`, the build's) when the line is first focused. -->
<script lang="ts">
  import { DitherAutocomplete, DitherPoster, DitherReveal, DitherScreen } from "@dither-ui/kit"
  import type { ScreenKind } from "@dither-ui/kit/engine/pixel.ts"
  import { isTyping } from "@/shared/lib/keys"
  import { routePath } from "@/shared/lib/routes"
  import Mascot from "@/shared/ui/Mascot.svelte"
  import {
    MODEL_RUN,
    nextScreen,
    offered,
    type Openable,
    SCREEN_KEY,
    sectionFor,
    type View,
    VIEWS,
  } from "./console"
  import { useDrive } from "./drive.svelte"
  import Later from "./Later.svelte"
  import { MARK_ART } from "./parts"
  import { INKS } from "./plate"
  import "./Console.css"

  let { held, onStir }: { held: boolean; onStir: () => void } = $props()

  let view = $state<View>("print")
  let screen = $state<ScreenKind>("bayer")
  const guide = $derived(VIEWS.find((v) => v.id === view)!.guide)

  const turn = useDrive()
  function show(v: View) {
    if (v === view) return
    view = v
    if (v === "model") turn.drive(MODEL_RUN)
  }

  function onKeydown(e: KeyboardEvent) {
    if (isTyping(e.target) || e.metaKey || e.ctrlKey || e.altKey) return
    const key = e.key.toLowerCase()
    const picked = VIEWS.find((v) => v.key === key)
    if (picked) show(picked.id)
    else if (key === SCREEN_KEY) screen = nextScreen(screen)
    else return
    e.preventDefault()
  }

  // The command line: the docs' sections, loaded the first time it is
  // focused, offered as the reader types; Enter opens the one it names.
  let line = $state("")
  let sections = $state.raw<readonly Openable[]>([])
  const offers = $derived(offered(line, sections).map((s) => s.label))

  async function wake() {
    if (!sections.length) sections = (await import("#dither-sections")).SECTIONS
  }

  function open(e: SubmitEvent) {
    e.preventDefault()
    const to = sectionFor(line, sections)
    if (to) window.location.assign(routePath(`/docs/${to.id}`))
  }
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div class="console-scope console" onkeydown={onKeydown}
  ><div class="console-bar"
    ><div class="seg" role="group" aria-label="What the screen shows"
      >{#each VIEWS as v (v.id)}<button
          type="button"
          aria-pressed={view === v.id}
          aria-keyshortcuts={v.key}
          onclick={() => show(v.id)}>{v.label}<kbd class="hint" aria-hidden="true">{v.key}</kbd></button
        >{/each}</div
    ><button
      type="button"
      class="key screen-key"
      aria-keyshortcuts={SCREEN_KEY}
      onclick={() => (screen = nextScreen(screen))}
      >Screen <span class="screen-name">{screen}</span><kbd class="hint" aria-hidden="true">{SCREEN_KEY}</kbd></button
    ></div
  ><DitherScreen {screen}
    ><!-- svelte-ignore a11y_no_static_element_interactions --><div
      class="print"
      onpointermove={() => view === "print" && onStir()}
      >{#if view === "print"}<DitherPoster seed={5} inks={INKS} cell={4} speed={1.5} paused={held} /><!-- The print
          stands over its own reflection on the obsidian: the same print at
          the same moment, turned over and thinned through the kit's wipe to
          two-fifths, then a fifth, of its cells. A shadow cannot show on
          black; a floor of the print's own cells can, and it is never a
          tint. (The poster inside is hidden from assistive technology by
          itself.) --><DitherReveal class="print-floor" progress={1 / 3} direction="down" band={20} aria-hidden="true"
          ><DitherPoster
            seed={5}
            inks={INKS}
            cell={4}
            speed={1.5}
            paused={held}
            class="print-mirror"
          /></DitherReveal
        >{:else}<Later part={MARK_ART} props={{ get turning() { return turn.driven } }} class="mark-art" />{/if}</div
    ></DitherScreen
  ><p class="guide" aria-live="polite"><Mascot size={18} alive class="guide-mascot" /><span>{guide}</span></p
  ><form class="cmd" role="search" aria-label="Open a docs section" onsubmit={open} onfocusin={wake}
    ><span class="prompt" aria-hidden="true">$</span><label class="cmd-field"
      ><span class="sr-only">A component or docs section</span><DitherAutocomplete
        suggestions={offers}
        modelValue={line}
        placeholder="Type a component, like gauge"
        onUpdateModelValue={(v) => (line = v)}
      /></label
    ><button type="submit" class="key">Open</button></form
  ></div
>
