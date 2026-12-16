<!-- The ask as a story: a stage pinned while the page scrolls past it plays
  one agent session (`story.ts`), a step per notch. Composed as a product
  shot, corner bleed: the session sits at the left like copy beside a hero
  (the ask as the sent message, then what the agent does, the line at work
  under a spinner, the done ones checked), and the Deploys screen it lays
  out is the hero at the right, inset a gutter from the stage's top and
  left and running off its right and bottom edges, where only the chart
  (filler that reads when cut) goes. The screen is never blank: each part's
  slot holds its place, and the parts resolve in their slots top to bottom
  as the agent lays them out. The step is the marker crossing the
  viewport's middle (one IntersectionObserver, no scroll listener). Under
  900px, or without an observer, the stage is not pinned and shows the last
  step, the whole session and screen. Screen readers get the whole session
  as a caption; the stage that plays it is decoration. -->
<script lang="ts" module>
  import { DOES, STEPS } from "./story"

  const LAST = STEPS - 1
  const TOLD = DOES.map((d) => d[0].toLowerCase() + d.slice(1))
  const NOTCHES = Array.from({ length: STEPS }, (_, i) => i)
</script>

<script lang="ts">
  import { onMount, tick } from "svelte"
  import {
    DitherIcon,
    DitherNumberText,
    DitherProgress,
    DitherSpinner,
    DitherSwitch,
    DitherText,
  } from "@dither-ui/kit"
  import Later from "./Later.svelte"
  import { SPARKLINE } from "./parts"
  import { ASK, DAYS, DEPLOYS, lineState, PARTS, RENDER } from "./story"
  import "./AgentStory.css"

  let step = $state(LAST)
  let pinned = $state(false)
  let auto = $state(true)

  // Each notch, bound as it renders with the pin.
  const markers = $state<HTMLElement[]>([])
  let io: IntersectionObserver | null = null
  let wide: MediaQueryList | null = null
  const inBand = new Set<number>()

  async function arm() {
    io?.disconnect()
    io = null
    inBand.clear()
    pinned = typeof IntersectionObserver !== "undefined" && (wide?.matches ?? false)
    if (!pinned) {
      step = LAST
      return
    }
    step = 0
    // The markers render with the pin: observe them once they are there.
    await tick()
    io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const i = markers.indexOf(e.target as HTMLElement)
          if (i < 0) continue
          if (e.isIntersecting) inBand.add(i)
          else inBand.delete(i)
        }
        if (inBand.size) step = Math.max(...inBand)
      },
      { rootMargin: "-50% 0px -50% 0px" },
    )
    for (const m of markers) io.observe(m)
  }

  onMount(() => {
    wide = window.matchMedia("(min-width: 900px)")
    wide.addEventListener("change", arm)
    void arm()
    return () => {
      wide?.removeEventListener("change", arm)
      io?.disconnect()
    }
  })

  const render = $derived(lineState(RENDER, step))
</script>

<div class={["agent-story-scope story", pinned && "pinned"]} style:--steps={STEPS}
  ><figure id="agent-ask" class="pin"
    ><div class="stage"
      ><!-- The session as it plays: decoration over the caption. --><div class="session" aria-hidden="true"
        ><p class="ask">{ASK}</p><ol class="does"
          >{#each DOES as line, i (i)}<li class={lineState(i, step)}
              ><span class="mark"
                >{#if lineState(i, step) === "working"}<DitherSpinner size={14} color="orange" />{:else}<DitherIcon
                    name="Check"
                    size={14}
                    strokeWidth={1.75}
                  />{/if}</span
              >{line}</li
            >{/each}</ol
        ></div
      ><!-- The screen the agent lays out, the hero of the shot. A part not laid
        out yet is out of reach too (inert): Tab never lands on a key the
        screen does not show. --><div class="screen crt-glass"
        ><!-- The render's result, a chip on the screen's corner: it comes with
          the line that renders, at work, then ready. --><div class={`render ${render}`} aria-hidden="true"
          ><span class="mark"
            >{#if render !== "done"}<DitherSpinner size={14} color="orange" />{:else}<DitherIcon
                name="Check"
                size={14}
                strokeWidth={1.75}
              />{/if}</span
          ><span class="render-words"
            ><span data-on={render !== "done" ? "" : undefined}>Rendering MP4</span><span
              data-on={render === "done" ? "" : undefined}>MP4 ready</span
            ></span
          ></div
        ><div class="screen-title">Deploys</div><div class="screen-row"
          ><div class={["part", step >= PARTS.count && "on"]} inert={step < PARTS.count || undefined}
            ><span class="slot"></span><div class="count"
              ><DitherNumberText value={DEPLOYS} class="count-n" /><DitherText tone="muted" size="xs"
                >deploys this week</DitherText
              ></div
            ></div
          ><div class={["part", step >= PARTS.meter && "on"]} inert={step < PARTS.meter || undefined}
            ><span class="slot"></span><div class="meter"
              ><DitherText tone="muted" size="xs">Build minutes, 64% used</DitherText><DitherProgress
                value={64}
                color="blue"
                aria-label="Build minutes"
              /></div
            ></div
          ></div
        ><div class={["part part-switch", step >= PARTS.toggle && "on"]} inert={step < PARTS.toggle || undefined}
          ><span class="slot"></span><div class="switch"
            ><DitherSwitch modelValue={auto} onUpdateModelValue={(on) => (auto = on)} label="Auto deploy" /><span
              aria-hidden="true">Auto deploy</span
            ></div
          ></div
        ><div class={["part part-chart", step >= PARTS.chart && "on"]} inert={step < PARTS.chart || undefined}
          ><span class="slot"></span><Later
            part={SPARKLINE}
            props={{ data: [...DAYS], color: "blue", variant: "dotted", sparkles: false, class: "chart" }}
            class="chart"
          /></div
        ></div
      ></div
    ><figcaption class="sr-only">
      The ask: {ASK} Your agent {TOLD.slice(0, -1).join(", ")} and {TOLD[TOLD.length - 1]}.
    </figcaption></figure
  >{#if pinned}<div class="markers" aria-hidden="true"
      >{#each NOTCHES as i (i)}<span bind:this={markers[i]}></span>{/each}</div
    >{/if}</div
>
