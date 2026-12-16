<!-- A chart frame's own rows: its type, style, animation, seed and margins. -->
<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { ChartModel } from "@/entities/chart"
  import { replay, setSelectedType } from "@/entities/editor/model/store.svelte"
  import { CHART_TYPES, EASING_NAMES, familyOf, STACKS } from "@/shared/config"
  import BezierEditor from "@/shared/ui/BezierEditor.svelte"
  import BloomField from "@/shared/ui/BloomField.svelte"
  import NumberField from "@/shared/ui/NumberField.svelte"
  import Segmented from "@/shared/ui/Segmented.svelte"
  import Toggle from "@/shared/ui/Toggle.svelte"
  import { REPLAY_KEY } from "../ui/fields"
  import Range from "../ui/Range.svelte"

  const ROLL_KEY =
    "rounded-md border border-border px-2 py-1 text-[11px] text-muted-foreground transition-colors hover:bg-card hover:text-foreground"
  const CLEAR_KEY =
    "rounded-md border border-border px-2 py-1 text-[11px] text-muted-foreground transition-colors hover:text-foreground"
  // Easing: three presets + "custom" which opens the bezier curve editor,
  // seeded from the preset's equivalent curve so the switch is seamless.
  const EASING_CHOICES = [...EASING_NAMES, "custom"] as const
  const SEED_BEZIER: Record<string, [number, number, number, number]> = {
    linear: [0.25, 0.25, 0.75, 0.75],
    "ease-out": [0.33, 1, 0.68, 1],
    "ease-in-out": [0.65, 0, 0.35, 1],
  }
  const roll = () => Math.floor(Math.random() * 1_000_000)

  let { chart }: { chart: ChartModel } = $props()

  const fam = $derived(familyOf(chart.type))
  const lined = $derived(chart.type === "area" || chart.type === "line")
  // Seed controls: one integer derives texture, motion, geometry and glow; the
  // effect seed pins the generative live-edge motion independently.
  const rollSeed = () => (chart.seed = roll())
  const clearSeed = () => (chart.seed = undefined)
  const rollEffect = () => (chart.effect = roll())
  const clearEffect = () => (chart.effect = undefined)
  const easingChoice = $derived.by<string>(() => {
    const e = chart.easing ?? "ease-in-out"
    return typeof e === "string" ? e : "custom"
  })
  const bezierPoints = $derived.by<[number, number, number, number]>(() => {
    const e = chart.easing
    return typeof e === "object" && e ? [e[0], e[1], e[2], e[3]] : SEED_BEZIER["ease-in-out"]
  })
  function setEasingChoice(v: string | number) {
    if (v === "custom") {
      const seed = SEED_BEZIER[easingChoice] ?? SEED_BEZIER["ease-in-out"]
      chart.easing = [seed[0], seed[1], seed[2], seed[3]]
    } else {
      chart.easing = v as (typeof EASING_NAMES)[number]
    }
  }
</script>

<section>
  <p class="mb-2 micro text-muted-foreground">Type</p>
  <div class="flex flex-wrap gap-0.5 rounded-md border border-border bg-background/60 p-0.5">
    {#each CHART_TYPES as t (t)}<button
        type="button"
        class={cn(
          "min-h-6 rounded-[5px] px-2.5 text-xs capitalize leading-none transition-colors",
          chart.type === t ? "ring-on" : "text-muted-foreground hover:text-foreground",
        )}
        aria-pressed={chart.type === t}
        onclick={() => setSelectedType(t)}>{t}</button
      >{/each}
  </div>
</section>

<section class="flex flex-col gap-3">
  <p class="micro text-muted-foreground">Style</p>
  <BloomField modelValue={chart.bloom} onUpdateModelValue={(v) => (chart.bloom = v as ChartModel["bloom"])} />
  {#if fam === "cartesian"}<Segmented
      modelValue={chart.stackType}
      options={STACKS}
      label="stack"
      onUpdateModelValue={(v) => (chart.stackType = v)}
    />{/if}{#if chart.type === "pie"}<Range
      label="radius"
      name="pie-radius"
      min={0}
      max={0.85}
      step={0.05}
      value={chart.innerRadius}
      set={(v) => (chart.innerRadius = v)}>{chart.innerRadius.toFixed(2)}</Range
    >{/if}
  <Range label="pixel" name="cell" min={1} max={6} step={1} value={chart.cell} set={(v) => (chart.cell = v)}
    >{chart.cell}px</Range
  >
  {#if chart.type === "bar"}<Range
      label="bar gap"
      name="bar-gap"
      min={0}
      max={0.7}
      step={0.02}
      value={chart.barGap}
      set={(v) => (chart.barGap = v)}>{chart.barGap.toFixed(2)}</Range
    ><Range
      label="edge"
      name="bar-edge"
      min={0}
      max={1}
      step={0.02}
      value={chart.barEdge}
      set={(v) => (chart.barEdge = v)}>{chart.barEdge.toFixed(2)}</Range
    >{/if}{#if chart.type === "line"}<Range
      label="glow"
      name="glow-size"
      min={0.05}
      max={0.4}
      step={0.01}
      value={chart.glowSize}
      set={(v) => (chart.glowSize = v)}>{chart.glowSize.toFixed(2)}</Range
    >{/if}{#if chart.type === "pie"}<Range
      label="pop"
      name="pie-pop"
      min={0}
      max={20}
      step={1}
      value={chart.popOut}
      set={(v) => (chart.popOut = v)}>{chart.popOut}px</Range
    ><Range
      label="rim"
      name="pie-rim"
      min={0}
      max={5}
      step={0.2}
      value={chart.rimWidth}
      set={(v) => (chart.rimWidth = v)}>{chart.rimWidth.toFixed(1)}</Range
    >{/if}{#if chart.type === "radar"}<Range
      label="falloff"
      name="radar-falloff"
      min={0.1}
      max={1}
      step={0.05}
      value={chart.falloff}
      set={(v) => (chart.falloff = v)}>{chart.falloff.toFixed(2)}</Range
    ><NumberField
      modelValue={chart.radarRings}
      label="rings"
      min={1}
      max={10}
      onUpdateModelValue={(v) => (chart.radarRings = v)}
    />{/if}{#if chart.type === "pie"}<Range
      label="start"
      name="pie-start"
      min={0}
      max={359}
      step={1}
      value={chart.startAngle}
      set={(v) => (chart.startAngle = v)}>{chart.startAngle}°</Range
    >{/if}
  <Range
    label="dim"
    name="dim-opacity"
    min={0}
    max={1}
    step={0.05}
    value={chart.dimOpacity}
    set={(v) => (chart.dimOpacity = v)}>{chart.dimOpacity.toFixed(2)}</Range
  >
  {#if chart.hoverLift}<Range
      label="hover"
      name="hover-strength"
      min={0}
      max={2}
      step={0.1}
      value={chart.hoverStrength}
      set={(v) => (chart.hoverStrength = v)}>{chart.hoverStrength.toFixed(1)}×</Range
    >{/if}
  <div class="flex gap-4">
    {#if fam === "cartesian"}<Toggle
        modelValue={chart.interactive}
        label="interactive"
        onUpdateModelValue={(v) => (chart.interactive = v)}
      /><Toggle
        modelValue={chart.crosshair}
        label="crosshair"
        onUpdateModelValue={(v) => (chart.crosshair = v)}
      />{/if}
  </div>
</section>

<section class="flex flex-col gap-3">
  <p class="micro text-muted-foreground">Animation</p>
  <!-- A field with a unit takes a row: a pair's half is too narrow for "4000 ms". -->
  <NumberField
    modelValue={chart.animationDuration}
    label="time"
    unit="ms"
    min={0}
    max={4000}
    step={50}
    onUpdateModelValue={(v) => (chart.animationDuration = v)}
  />
  <NumberField
    modelValue={chart.animationDelay}
    label="delay"
    unit="ms"
    min={0}
    max={4000}
    step={50}
    onUpdateModelValue={(v) => (chart.animationDelay = v)}
  />
  <Segmented modelValue={easingChoice} options={EASING_CHOICES} label="easing" onUpdateModelValue={setEasingChoice} />
  {#if easingChoice === "custom"}<BezierEditor
      modelValue={bezierPoints}
      onUpdateModelValue={(v) => (chart.easing = [v[0], v[1], v[2], v[3]])}
    />{/if}{#if chart.type === "bar"}<Range
      label="stagger"
      name="bar-stagger"
      min={0}
      max={0.9}
      step={0.05}
      value={chart.stagger}
      set={(v) => (chart.stagger = v)}>{chart.stagger.toFixed(2)}</Range
    >{/if}
  <div class="flex flex-wrap gap-x-4 gap-y-2 pt-0.5">
    <Toggle modelValue={chart.animate} label="animate" onUpdateModelValue={(v) => (chart.animate = v)} />
    <Toggle modelValue={chart.hoverLift} label="hover lift" onUpdateModelValue={(v) => (chart.hoverLift = v)} />
    {#if lined}<Toggle
        modelValue={chart.sparkles}
        label="sparkles"
        onUpdateModelValue={(v) => (chart.sparkles = v)}
      />{/if}
  </div>
  {#if lined && chart.sparkles}<Range
      label="stars"
      name="sparkle-density"
      min={0.2}
      max={3}
      step={0.1}
      value={chart.sparkleDensity}
      set={(v) => (chart.sparkleDensity = v)}>{chart.sparkleDensity.toFixed(1)}×</Range
    ><Range
      label="wink"
      name="sparkle-speed"
      min={0.2}
      max={3}
      step={0.1}
      value={chart.sparkleSpeed}
      set={(v) => (chart.sparkleSpeed = v)}>{chart.sparkleSpeed.toFixed(1)}×</Range
    >{/if}
  <div class="flex flex-wrap gap-x-4 gap-y-2">
    <button type="button" class={REPLAY_KEY} onclick={() => replay()}
      ><svg viewBox="0 0 24 24" class="size-3" fill="none" stroke="currentColor" stroke-width="2"
        ><path d="M21 12a9 9 0 1 1-3-6.7L21 8" /><path d="M21 3v5h-5" /></svg
      >Replay</button
    >
  </div>
</section>

<section class="flex flex-col gap-2">
  <p class="micro text-muted-foreground">Seed</p>
  <p class="text-[10px] leading-relaxed text-muted-foreground">
    One integer derives texture, motion, geometry and glow. Explicit controls above always win.
  </p>
  <div class="flex items-center gap-2">
    <span class="prop-name text-[11px] text-muted-foreground">master</span>
    <button type="button" class={ROLL_KEY} onclick={rollSeed}>Roll</button>
    <span class="flex-1 truncate text-[11px] tabular-nums text-foreground">{chart.seed ?? "off"}</span>
    {#if chart.seed !== undefined}<button type="button" class={CLEAR_KEY} onclick={clearSeed}>clear</button>{/if}
  </div>
  {#if lined}<div class="flex items-center gap-2">
      <span class="prop-name text-[11px] text-muted-foreground">motion</span>
      <button type="button" class={ROLL_KEY} onclick={rollEffect}>Roll</button>
      <span class="flex-1 truncate text-[11px] tabular-nums text-foreground">{chart.effect ?? "seed"}</span>
      {#if chart.effect !== undefined}<button type="button" class={CLEAR_KEY} onclick={clearEffect}
          >clear</button
        >{/if}
    </div>{/if}
</section>

{#if fam === "cartesian"}<section>
    <p class="mb-2 micro text-muted-foreground">Margins</p>
    <div class="prop-pairs">
      <NumberField
        modelValue={chart.margins.top}
        label="top"
        min={0}
        onUpdateModelValue={(v) => (chart.margins.top = v)}
      />
      <NumberField
        modelValue={chart.margins.right}
        label="right"
        min={0}
        onUpdateModelValue={(v) => (chart.margins.right = v)}
      />
      <NumberField
        modelValue={chart.margins.bottom}
        label="bottom"
        min={0}
        onUpdateModelValue={(v) => (chart.margins.bottom = v)}
      />
      <NumberField
        modelValue={chart.margins.left}
        label="left"
        min={0}
        onUpdateModelValue={(v) => (chart.margins.left = v)}
      />
    </div>
  </section>{/if}
