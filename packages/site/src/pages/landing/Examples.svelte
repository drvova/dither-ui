<!-- "Every component, live.": the title beside a line and the docs link,
  then a bento of live kit components, row by row (`BENTO`), each a card of
  its art over its name. The name leads into the docs section; the art is
  the component itself, hands on, in the kit's blue with the ember for a
  second voice. Each card's art prints itself once as it comes into view;
  of the surfaces that move by themselves one plays at a time; everything
  that moves has its pause. From 1024px each card slides up into place in
  step with the scroll (`Examples.css`, a view timeline each); a press on a
  card's ground gives under the hand (`data-press="card"`). Under 1024px
  the bento is a rail of cards, each a flick, its dots links to each card,
  the one at the rail's start lit by the rail's own scroll timeline. -->
<script lang="ts" module>
  import type { ButtonVariant, DitherColor } from "@dither-ui/kit"

  // The heavy cards are their own chunks, fetched as the card nears the
  // viewport and rendered in a browser only: the shader's WebGL engine, the
  // translator's utility map, the fluid's canvas engine.
  const LAZY = new Set(["shader", "styling", "ferrofluid"])
  const loadShader = () => import("@dither-ui/kit/svelte/shader/DitherShader.svelte")
  const loadFerrofluid = () => import("@dither-ui/kit/svelte/backgrounds/Ferrofluid.svelte")
  const loadExport = () => import("./ExportScene.svelte")
  // Cards whose art runs to the card's edges.
  const FLUSH = new Set(["world", "print-screens", "silk", "shader", "ferrofluid", "styling"])

  // One moving layer at a time (`spotlight.ts`): of the surfaces that move by
  // themselves only the spotlit one plays, the rest hold a still frame. A
  // chip says whether its surface plays: a pause is the reader's and outlasts
  // the spotlight, and play on a held surface makes it the reader's choice.
  // A mouse or pen hovering a card, or keyboard focus inside it, points at
  // it; a touch chooses through the chip, since a tap (which also focuses)
  // would point at the card and then toggle what it just started.
  /** A card's address on the page, which the rail's dots lead to. */
  const cardId = (id: string) => `example-${id}`

  const MOVING = ["world", "shader", "ferrofluid", "silk"] as const
  type Moving = (typeof MOVING)[number]
  const isMoving = (id: string): id is Moving => (MOVING as readonly string[]).includes(id)

  // 3D model: a seeded probe on a picked ramp; "New model" is the next seed.
  const BLUE = ["#0c1730", "#1e429f", "#2f6fd0", "#7ba3ee", "#c9dbff"]
  const RAMPS = {
    blue: BLUE,
    metal: ["#101214", "#25292d", "#5d6268", "#a6abb1", "#e4e1d8"],
    ember: ["#170b04", "#4f240b", "#a84d17", "#f08a3c", "#ffd9b0"],
  }
  type Ramp = keyof typeof RAMPS
  const RAMP_NAMES = Object.keys(RAMPS) as Ramp[]

  // Area chart: one seed sets every fill; roll it and every fill changes.
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
  const REVENUE = [42, 51, 48, 63, 71, 68, 79, 86, 82, 94, 102, 118]
  const EXPENSES = [31, 34, 33, 39, 44, 47, 46, 52, 55, 58, 61, 67]
  const AREA_ROWS = MONTHS.map((month, i) => ({ month, revenue: REVENUE[i], expenses: EXPENSES[i] }))
  const AREA_CONFIG = {
    revenue: { label: "Revenue", color: "blue" as DitherColor },
    expenses: { label: "Expenses", color: "grey" as DitherColor },
  }

  // Button: four fills, five hues.
  const FILLS: ButtonVariant[] = ["gradient", "dotted", "hatched", "solid"]
  const HUES: DitherColor[] = ["blue", "orange", "green", "purple", "pink"]

  // Shader: the kit's seeded sample (every seed a different GLSL program),
  // 1-bit in the kit's blue, on a palette ramp, or in its own colours.
  const OUTPUTS = ["mono", "ramp", "colour"] as const
  const SHADER_RAMP: DitherColor[] = ["blue", "purple", "pink", "orange"]

  // Ferrofluid: the ember first (beside the blue area chart), the kit's blue,
  // or the page's grey.
  const FLUIDS = {
    blue: ["#2f6fd0", "#7ba3ee", "#c9dbff"],
    ember: ["#a84d17", "#f08a3c", "#ffd9b0"],
    grey: ["#25292d", "#5d6268", "#a6abb1"],
  } as const
  type Fluid = keyof typeof FLUIDS
  const FLUID_NAMES = Object.keys(FLUIDS) as Fluid[]

  // Silk, in the kit's blue.
  const SILK = [BLUE[2], BLUE[4], BLUE[2]]
</script>

<script lang="ts">
  import { onMount, untrack } from "svelte"
  import { SvelteSet } from "svelte/reactivity"
  import {
    Area,
    AreaChart,
    DitherButton,
    DitherDecryptedText,
    DitherGauge,
    DitherGradient,
    DitherIcon,
    DitherKnob,
    DitherNumberFlow,
    DitherReveal,
    DitherScreen,
    DitherSilk,
    DitherSlideAction,
    DitherWorld,
    Sparkline,
    XAxis,
  } from "@dither-ui/kit"
  import { cssColor, SCREEN_KINDS, type ScreenKind } from "@dither-ui/kit/engine"
  import { sampleWorld } from "@dither-ui/kit/engine/world.ts"
  import { routePath } from "@/shared/lib/routes"
  import { COMPONENT_COUNT } from "./facts"
  import { BENTO, staggers } from "./hub"
  import PauseChip from "./PauseChip.svelte"
  import RiseWords from "./RiseWords.svelte"
  import { spotlight } from "./spotlight"
  import { ago, DAYS, FRAMES, shown, WEEK_CHANGE } from "./stat"
  import "./Examples.css"

  const near = new SvelteSet<string>()
  let bento: HTMLUListElement | undefined

  const stilled = new SvelteSet<Moving>()
  let pointed = $state<Moving | null>(null)
  let chosen = $state<Moving | null>(null)
  const visible = new SvelteSet<Moving>()
  const centred = new SvelteSet<Moving>()
  let last = $state<Moving | null>(null)
  const lit = $derived(spotlight(MOVING, { pointed, chosen, visible, centred, last }))
  // The last one that played, from the first change on.
  let first = true
  $effect(() => {
    const id = lit
    if (first) first = false
    else untrack(() => (last = id))
  })
  const playing = (id: Moving) => lit === id && !stilled.has(id)
  const setPlaying = (id: Moving, on: boolean) => {
    if (!on) return void stilled.add(id)
    stilled.delete(id)
    chosen = id
  }
  const aim = (id: string) => {
    if (!isMoving(id)) return
    pointed = id
    chosen = id
  }
  const hover = (e: PointerEvent, id: string) => {
    if (e.pointerType !== "touch") aim(id)
  }
  const focus = (e: FocusEvent, id: string) => {
    if (e.target instanceof Element && e.target.matches(":focus-visible")) aim(id)
  }
  const leave = (id: string) => {
    if (pointed === id) pointed = null
  }

  const observers: IntersectionObserver[] = []
  const watchCards = (
    selector: string,
    init: IntersectionObserverInit,
    on: (el: HTMLElement, inside: boolean, io: IntersectionObserver) => void,
  ) => {
    const cards = [...(bento?.querySelectorAll<HTMLElement>(selector) ?? [])]
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) on(e.target as HTMLElement, e.isIntersecting, io)
    }, init)
    for (const c of cards) io.observe(c)
    observers.push(io)
  }
  const movingOf = (el: HTMLElement) => el.dataset.moving as Moving

  // Each card's reveal delay, read from the laid-out bento before any reveal
  // plays (a reveal starts as its card comes into view, after this).
  let delays = $state<number[]>([])
  /** Each card's delay from the bento's box and its cards' boxes. */
  function stagger(box: DOMRectReadOnly, cards: DOMRectReadOnly[]) {
    delays = staggers(
      cards.map((c) => ({ top: c.top - box.top, left: c.left - box.left })),
      box.width,
    )
  }
  onMount(() => {
    const stop = () => observers.forEach((io) => io.disconnect())
    const el = bento
    if (el && typeof IntersectionObserver !== "undefined") {
      // The boxes come from an observer's first report, measured as the frame
      // lays out: read at mount they forced a layout of the whole page in the
      // middle of mounting it. It reports before the reveals' own observers.
      const at = new Map<Element, DOMRectReadOnly>()
      const measure = new IntersectionObserver((entries) => {
        for (const e of entries) at.set(e.target, e.boundingClientRect)
        const box = at.get(el)
        const cards = [...el.children].map((c) => at.get(c))
        if (!box || !cards.every(Boolean)) return
        measure.disconnect()
        stagger(box, cards as DOMRectReadOnly[])
      })
      observers.push(measure)
      measure.observe(el)
      for (const c of el.children) measure.observe(c)
    } else if (el)
      stagger(
        el.getBoundingClientRect(),
        [...el.children].map((c) => c.getBoundingClientRect()),
      )
    if (typeof IntersectionObserver === "undefined") {
      bento?.querySelectorAll<HTMLElement>("[data-lazy]").forEach((c) => near.add(c.dataset.lazy ?? ""))
      for (const id of MOVING) {
        visible.add(id)
        centred.add(id)
      }
      return stop
    }
    // The heavy cards load 600px ahead; each moving card is tracked on screen
    // and across the middle tenth of the viewport.
    watchCards("[data-lazy]", { rootMargin: "600px 0px" }, (el, inside, io) => {
      if (!inside) return
      near.add(el.dataset.lazy ?? "")
      io.unobserve(el)
    })
    watchCards("[data-moving]", {}, (el, inside) => (inside ? visible.add(movingOf(el)) : visible.delete(movingOf(el))))
    watchCards("[data-moving]", { rootMargin: "-45% 0px -45% 0px" }, (el, inside) =>
      inside ? centred.add(movingOf(el)) : centred.delete(movingOf(el)),
    )
    return stop
  })

  let ramp = $state<Ramp>("blue")
  let model = $state(7)

  // The instrument: the knob sets the load, the dial's needle settles on it.
  let load = $state(64)

  // Print screens: one tone ramp, raw on the left and printed on the right,
  // the split dragged (or stepped by keyboard) and the screen switched in
  // place. The raw ramp runs in linear light, so the printed cells average to
  // it: from a step back the two halves are one tone.
  let screen = $state<ScreenKind>("bayer")
  let split = $state(42)

  let fills = $state(1984)
  // Four digits, as the first: every roll keeps its columns and rolls them.
  const roll = () => (fills = 1000 + Math.floor(Math.random() * 9000))

  const btn = $state({ variant: "gradient" as ButtonVariant, color: "blue" as DitherColor })

  let output = $state<(typeof OUTPUTS)[number]>("mono")
  let program = $state(3)

  let fluid = $state<Fluid>("ember")

  // Slide action: how many slides confirmed.
  let confirmed = $state(0)

  // Stat card: scrub the chart and the headline rolls to the day under the
  // pointer (`stat.ts`).
  let day = $state<number | null>(null)
</script>

<!-- A card's art: the component itself, with its own controls. -->
{#snippet art(id: string)}{#if id === "world"}<DitherWorld
      source={sampleWorld(model)}
      colors={RAMPS[ramp]}
      autoRotate={playing("world") ? 14 : 0}
      grain={0.4}
      frameRate={12}
      label={`A seeded 3D probe, model ${model}, turning slowly through the kit's Bayer cells`}
      class="h-full w-full"
    /><PauseChip
      modelValue={playing("world")}
      onUpdateModelValue={(on) => setPlaying("world", on)}
      label="Pause the model"
      class="chip"
    /><div class="art-tools"
      ><div class="seg" role="group" aria-label="Model ramp"
        >{#each RAMP_NAMES as r (r)}<button type="button" aria-pressed={ramp === r} onclick={() => (ramp = r)}
            >{r}</button
          >{/each}</div
      ><button type="button" class="key" onclick={() => model++}>New model</button></div
    >{:else if id === "gauge"}<div class="instrument"
      ><DitherGauge value={load} label="load" warn={0.8} class="instrument-dial" /><DitherKnob
        modelValue={load}
        onUpdateModelValue={(v) => (load = v)}
        size={52}
        label="Load"
      /></div
    >{:else if id === "print-screens"}<div class="split" style:--split={`${split}%`}
      ><DitherScreen {screen}
        ><DitherGradient from="#e4e1d8" to="#101214" direction="down" cell={5} class="split-layer" /></DitherScreen
      ><div class="split-layer split-raw" aria-hidden="true"></div><input
        value={split}
        oninput={(e) => (split = Number(e.currentTarget.value))}
        type="range"
        min="0"
        max="100"
        class="split-range"
        aria-label="The ramp raw on the left, printed on the right: move the split"
      /><span class="split-handle" aria-hidden="true"
        ><span class="split-grip"><DitherIcon name="GripVertical" size={14} strokeWidth={1.75} /></span></span
      ><div class="art-tools"
        ><div class="seg" role="group" aria-label="Screen"
          >{#each SCREEN_KINDS as k (k)}<button type="button" aria-pressed={screen === k} onclick={() => (screen = k)}
              >{k}</button
            >{/each}</div
        ></div
      ></div
    >{:else if id === "area"}<div class="panel"
      ><!-- A new seed is a new chart, so every fill prints in again. -->{#key fills}<AreaChart
          data={AREA_ROWS}
          config={AREA_CONFIG}
          seed={fills}
          sparkles={false}
          class="area-chart"
          ><XAxis dataKey="month" maxTicks={6} /><Area dataKey="expenses" variant={fills + 1} /><Area
            dataKey="revenue"
            variant={fills}
          /></AreaChart
        >{/key}<div class="row"
        ><button type="button" class="key" onclick={roll}>Roll a seed</button><span class="readout"
          >seed <DitherNumberFlow value={fills} /></span
        ></div
      ></div
    >{:else if id === "button"}<div class="stack"
      ><DitherButton color={btn.color} variant={btn.variant} class="min-h-12 px-8 text-sm">Publish</DitherButton><div
        class="seg"
        role="group"
        aria-label="Fill"
        >{#each FILLS as v (v)}<button
            type="button"
            aria-pressed={btn.variant === v}
            onclick={() => (btn.variant = v)}>{v}</button
          >{/each}</div
      ><div class="swatches" role="group" aria-label="Hue"
        >{#each HUES as c (c)}<button
            type="button"
            class="swatch"
            aria-label={c}
            aria-pressed={btn.color === c}
            style:background-color={cssColor(c)}
            onclick={() => (btn.color = c)}
          ></button>{/each}</div
      ></div
    >{:else if id === "shader"}<div
      >{#if near.has("shader")}{#await loadShader() then { default: DitherShader }}<DitherShader
            seed={program}
            mono={output === "mono"}
            colors={output === "ramp" ? SHADER_RAMP : undefined}
            color="blue"
            cell={4}
            paused={!playing("shader")}
            label={`The kit's sample shader, seed ${program}`}
            class="h-full w-full"
          />{/await}{/if}</div
    ><PauseChip
      modelValue={playing("shader")}
      onUpdateModelValue={(on) => setPlaying("shader", on)}
      label="Pause the shader"
      class="chip"
    /><div class="art-tools"
      ><div class="seg" role="group" aria-label="Shader output"
        >{#each OUTPUTS as m (m)}<button type="button" aria-pressed={output === m} onclick={() => (output = m)}
            >{m}</button
          >{/each}</div
      ><button type="button" class="key" onclick={() => program++}>New shader</button></div
    >{:else if id === "ferrofluid"}<div
      >{#if near.has("ferrofluid")}{#await loadFerrofluid() then { default: DitherFerrofluid }}<DitherFerrofluid
            colors={[...FLUIDS[fluid]]}
            paused={!playing("ferrofluid")}
            class="h-full w-full"
          />{/await}{/if}</div
    ><PauseChip
      modelValue={playing("ferrofluid")}
      onUpdateModelValue={(on) => setPlaying("ferrofluid", on)}
      label="Pause the fluid"
      class="chip"
    /><div class="art-tools"
      ><div class="seg" role="group" aria-label="Fluid palette"
        >{#each FLUID_NAMES as f (f)}<button type="button" aria-pressed={fluid === f} onclick={() => (fluid = f)}
            >{f}</button
          >{/each}</div
      ></div
    >{:else if id === "styling"}<div
      >{#if near.has("styling")}{#await loadExport() then { default: ExportScene }}<ExportScene />{/await}{/if}</div
    >{:else if id === "slide-action"}<div class="stack"
      ><DitherSlideAction
        label="Slide to confirm"
        color="blue"
        class="w-full max-w-80"
        onConfirm={() => confirmed++}
      /><span class="readout">confirmed <DitherNumberFlow value={confirmed} /></span></div
    >{:else if id === "stats-cards"}<div class="panel stat"
      ><span class="panel-d">Frames exported</span><DitherNumberFlow value={shown(day)} class="stat-v" /><span
        class="panel-d stat-sub"
        ><span data-on={day === null ? "" : undefined} aria-hidden={day !== null}
          ><b>+{WEEK_CHANGE}%</b> on the week before</span
        ><span data-on={day === null ? undefined : ""} aria-hidden={day === null}>{ago(day ?? DAYS - 1)}</span></span
      ><Sparkline
        data={FRAMES}
        color="blue"
        interactive
        label="Frames exported"
        hoverLift={false}
        sparkles={false}
        class="stat-spark"
        onHoverChange={(d) => (day = d)}
      /></div
    >{:else if id === "silk"}<DitherSilk colors={SILK} frameRate={12} paused={!playing("silk")} class="h-full w-full" /><PauseChip
      modelValue={playing("silk")}
      onUpdateModelValue={(on) => setPlaying("silk", on)}
      label="Pause the silk"
      class="chip"
    />{:else if id === "decrypted-text"}<p class="cipher"
      ><DitherDecryptedText text="Decoded as" /><DitherDecryptedText text="it comes into view." /></p
    >{/if}{/snippet}

<section id="examples" aria-labelledby="examples-h" class="examples-scope examples"
  ><div class="sec-head rise"
    ><h2 id="examples-h" class="section-title"><RiseWords text="Every component, live." /></h2><div class="sec-side"
      ><p data-rise class="sec-lede">
        {COMPONENT_COUNT} components on one engine. <span class="lede-key">Every card is the real thing</span>, so poke
        it, then open its docs for the props and the code.
      </p><a data-rise href={routePath("/docs")} class="more-link" style:--rise-n={1}
        >See every section in the docs</a
      ></div
    ></div
  ><ul bind:this={bento} class="bento" aria-label="Examples from the docs"
    >{#each BENTO as t, i (t.id)}<li
        id={cardId(t.id)}
        class={`card t-${t.id}`}
        data-press="card"
        data-lazy={LAZY.has(t.id) ? t.id : undefined}
        data-moving={isMoving(t.id) ? t.id : undefined}
        onpointerenter={(e) => hover(e, t.id)}
        onpointerleave={() => leave(t.id)}
        onfocusin={(e) => focus(e, t.id)}
        onfocusout={() => leave(t.id)}
        ><DitherReveal
          class={FLUSH.has(t.id) ? "card-art flush" : "card-art"}
          duration={0.72}
          delay={delays[i] ?? 0}
          easing="glide">{@render art(t.id)}</DitherReveal
        ><p class="card-foot"><a href={routePath(`/docs/${t.id}`)} class="card-name">{t.label}</a></p></li
      >{/each}</ul
  ><div class="rail-dots" role="group" aria-label="Go to an example" style:--n={BENTO.length}
    >{#each BENTO as t, i (t.id)}<a href={`#${cardId(t.id)}`} aria-label={t.label} style:--i={i}></a>{/each}</div
  ></section
>
