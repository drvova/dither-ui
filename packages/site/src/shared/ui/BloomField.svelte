<!-- A bloom: a preset level, or a custom one by its sliders. -->
<script lang="ts" module>
  import type { BloomConfig } from "@dither-ui/kit/engine"
  import { BLOOMS } from "@/shared/config"

  // Mirrors the engine's bloom presets so "custom" seeds from the current look.
  const SEED: Record<string, Required<Omit<BloomConfig, "blend">>> = {
    off: { blur: 3, brightness: 1.35, opacity: 0.7, saturate: 1.4 },
    low: { blur: 3, brightness: 1.35, opacity: 0.7, saturate: 1.4 },
    high: { blur: 5, brightness: 1.5, opacity: 0.78, saturate: 1.5 },
    aura: { blur: 15, brightness: 2.9, opacity: 0.1, saturate: 3 },
  }

  const CHOICES = [...BLOOMS, "custom"] as const
  const num = (e: Event) => Number((e.target as HTMLInputElement).value)

  const SLIDERS = [
    { key: "blur", label: "blur", min: 0, max: 30, step: 1, fmt: (v: number) => `${v}px` },
    { key: "brightness", label: "bright", min: 1, max: 4, step: 0.05, fmt: (v: number) => v.toFixed(2) },
    { key: "opacity", label: "opacity", min: 0, max: 1, step: 0.02, fmt: (v: number) => v.toFixed(2) },
    { key: "saturate", label: "saturate", min: 1, max: 4, step: 0.05, fmt: (v: number) => v.toFixed(2) },
  ] as const
</script>

<script lang="ts">
  import { bloomFromSeed, type BloomLevel } from "@dither-ui/kit/engine"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import Segmented from "./Segmented.svelte"
  import type { BloomFieldProps } from "./props"

  let { modelValue, class: className, onUpdateModelValue, ...rest }: BloomFieldProps = $props()
  const choice = $derived(typeof modelValue === "string" ? modelValue : "custom")
  const cfg = $derived<Required<Omit<BloomConfig, "blend">>>(
    typeof modelValue === "string"
      ? SEED[modelValue]
      : typeof modelValue === "number"
        ? { ...SEED.low, ...bloomFromSeed(modelValue) }
        : { ...SEED.low, ...modelValue },
  )

  function setChoice(v: string) {
    if (v === "custom") onUpdateModelValue?.({ ...cfg })
    else onUpdateModelValue?.(v as BloomLevel)
  }
  function set(key: keyof BloomConfig, value: number) {
    onUpdateModelValue?.({ ...cfg, [key]: value })
  }
</script>

<div {...rest} class={cn("flex flex-col gap-2.5", className)}
  ><Segmented modelValue={choice} options={CHOICES} label="bloom" onUpdateModelValue={setChoice} />{#if choice === "custom"}{#each SLIDERS as s (s.key)}<label
        class="flex items-center gap-2 text-[11px] text-muted-foreground"
        ><span class="prop-name">{s.label}</span><input
          type="range"
          name={`bloom-${s.key}`}
          min={s.min}
          max={s.max}
          step={s.step}
          value={cfg[s.key]}
          class="flex-1 accent-foreground"
          oninput={(e) => set(s.key, num(e))}
        /><span class="w-9 shrink-0 text-right tabular-nums text-foreground">{s.fmt(cfg[s.key])}</span></label
      >{/each}{/if}</div
>
