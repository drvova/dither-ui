<!-- A fill's texture: a preset variant, or a custom one by its sliders. -->
<script lang="ts" module>
  import { VARIANTS } from "@/shared/config"

  const CHOICES = [...VARIANTS, "custom"] as const
  const num = (e: Event) => Number((e.target as HTMLInputElement).value)

  const SLIDERS = [
    { key: "ramp", label: "fade", min: 0, max: 1, step: 0.05 },
    { key: "density", label: "density", min: 0, max: 1, step: 0.05 },
    { key: "offTier", label: "off tier", min: 0, max: 1, step: 0.05 },
    { key: "edge", label: "edge", min: 0, max: 1, step: 0.05 },
  ] as const
</script>

<script lang="ts">
  import { resolveTexture, type TextureConfig, type VariantInput } from "@dither-ui/kit/engine"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import Segmented from "./Segmented.svelte"
  import Toggle from "./Toggle.svelte"
  import type { TextureFieldProps } from "./props"

  let { modelValue, class: className, onUpdateModelValue, ...rest }: TextureFieldProps = $props()
  const choice = $derived(typeof modelValue === "string" ? modelValue : "custom")
  const tex = $derived<Required<TextureConfig>>({ ...resolveTexture(modelValue) })

  function setChoice(v: string) {
    if (v === "custom") {
      // Seed from the current preset so the switch is seamless (clamp solid's
      // internal always-lit bias back into the visible 0–1 range).
      const seed = { ...resolveTexture(modelValue) }
      seed.density = Math.min(1, seed.density)
      onUpdateModelValue?.(seed)
    } else {
      onUpdateModelValue?.(v as VariantInput)
    }
  }
  function set<K extends keyof TextureConfig>(key: K, value: TextureConfig[K]) {
    onUpdateModelValue?.({ ...tex, density: Math.min(1, tex.density), [key]: value })
  }
</script>

<div {...rest} class={cn("flex flex-col gap-2.5", className)}
  ><Segmented modelValue={choice} options={CHOICES} label="variant" onUpdateModelValue={setChoice} />{#if choice === "custom"}{#each SLIDERS as s (s.key)}<label
        class="flex items-center gap-2 text-[11px] text-muted-foreground"
        ><span class="prop-name">{s.label}</span><input
          type="range"
          name={`tex-${s.key}`}
          min={s.min}
          max={s.max}
          step={s.step}
          value={tex[s.key]}
          class="flex-1 accent-foreground"
          oninput={(e) => set(s.key, num(e))}
        /><span class="w-8 shrink-0 text-right tabular-nums text-foreground">{tex[s.key].toFixed(2)}</span></label
      >{/each}<label class="flex items-center gap-2 text-[11px] text-muted-foreground"
      ><span class="prop-name">hatch</span><input
        type="range"
        name="tex-hatch"
        min="0"
        max="8"
        step="1"
        value={tex.hatch}
        class="flex-1 accent-foreground"
        oninput={(e) => set("hatch", num(e))}
      /><span class="w-8 shrink-0 text-right tabular-nums text-foreground">{tex.hatch || "off"}</span></label
    ><Toggle modelValue={tex.gaps} label="real gaps (dotted look)" onUpdateModelValue={(on) => set("gaps", on)} />{/if}</div
>
