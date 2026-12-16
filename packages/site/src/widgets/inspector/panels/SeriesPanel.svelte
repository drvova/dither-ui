<!-- A series layer (a pie's slice): its label, colour, texture and markers. -->
<script lang="ts">
  import { familyOf } from "@/shared/config"
  import ColorField from "@/shared/ui/ColorField.svelte"
  import NumberField from "@/shared/ui/NumberField.svelte"
  import Segmented from "@/shared/ui/Segmented.svelte"
  import TextureField from "@/shared/ui/TextureField.svelte"
  import Toggle from "@/shared/ui/Toggle.svelte"
  import { layerSeries } from "../model/series"
  import Range from "../ui/Range.svelte"
  import Text from "../ui/Text.svelte"
  import type { LayerPanelProps } from "./types"

  const DOT_VARIANTS = ["border", "colored-border", "filled"] as const

  let props: LayerPanelProps = $props()
  const fam = $derived(familyOf(props.chart.type))
  const s = $derived(layerSeries(props.chart, props.layer))
</script>

{#if s}<Text label="label" name="series-label" value={s.label} set={(v) => (s.label = v)} />
  <div class="text-[11px] text-muted-foreground">
    <span class="mb-1 block">color</span>
    <ColorField modelValue={s.color} onUpdateModelValue={(v) => (s.color = v)} />
  </div>
  {#if props.chart.type !== "line"}<TextureField
      modelValue={s.variant}
      onUpdateModelValue={(v) => (s.variant = v)}
    />{/if}{#if fam === "cartesian"}<Range
      label="opacity"
      name="series-opacity"
      min={0}
      max={1}
      step={0.05}
      value={s.opacity}
      set={(v) => (s.opacity = v)}>{s.opacity.toFixed(2)}</Range
    >{/if}
  <div class="flex gap-4 pt-0.5">
    <Toggle modelValue={s.on} label="visible" onUpdateModelValue={(v) => (s.on = v)} />
    <Toggle modelValue={s.isClickable} label="clickable" onUpdateModelValue={(v) => (s.isClickable = v)} />
  </div>
  {#if fam === "cartesian"}<section class="flex flex-col gap-2.5 border-t border-border/60 pt-3">
      <p class="micro text-muted-foreground">Markers</p>
      <Toggle modelValue={s.dots.on} label="dots at every point" onUpdateModelValue={(v) => (s.dots.on = v)} />
      {#if s.dots.on}<Segmented
          modelValue={s.dots.variant}
          options={DOT_VARIANTS}
          label="style"
          onUpdateModelValue={(v) => (s.dots.variant = v)}
        /><NumberField
          modelValue={s.dots.r}
          label="radius"
          min={1}
          max={8}
          step={0.5}
          onUpdateModelValue={(v) => (s.dots.r = v)}
        />{/if}
      <Toggle
        modelValue={s.activeDot.on}
        label="active dot on hover"
        onUpdateModelValue={(v) => (s.activeDot.on = v)}
      />
      {#if s.activeDot.on}<Segmented
          modelValue={s.activeDot.variant}
          options={DOT_VARIANTS}
          label="style"
          onUpdateModelValue={(v) => (s.activeDot.variant = v)}
        /><NumberField
          modelValue={s.activeDot.r}
          label="radius"
          min={1}
          max={10}
          step={0.5}
          onUpdateModelValue={(v) => (s.activeDot.r = v)}
        />{/if}
    </section>{/if}{/if}
