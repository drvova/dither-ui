<!-- A kit colour from the presets, or a custom one on a saturation and value
  square, a hue track and its hex. -->
<script lang="ts">
  import { untrack } from "svelte"
  import { colorToHex, cssColor, hexToHsv, hsvToHex } from "@dither-ui/kit/engine"
  import { clamp01 } from "@dither-ui/kit/engine/pixel.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import { COLORS } from "@/shared/config"
  import { followPointer } from "@/shared/lib/follow"
  import type { ColorFieldProps } from "./props"
  import "./ColorField.css"

  let { modelValue, class: className, onUpdateModelValue, ...rest }: ColorFieldProps = $props()

  const presets = COLORS as readonly string[]
  const isPreset = $derived(presets.includes(modelValue as string))

  const fromModel = () => {
    const c = hexToHsv(colorToHex(modelValue))
    return { h: c.h, s: c.s, v: c.v }
  }
  let hsv = $state(fromModel())
  const hex = $derived(hsvToHex(hsv.h, hsv.s, hsv.v))

  // Re-read the model when it changes, but not on our own emit (avoids
  // thumb jitter).
  let seen = untrack(() => modelValue)
  $effect.pre(() => {
    const v = modelValue
    if (v === seen) return
    seen = v
    if (presets.includes(v as string) || v !== hex) hsv = fromModel()
  })

  const push = () => onUpdateModelValue?.(hex)

  let square = $state<HTMLDivElement>()
  function onSquare(e: PointerEvent) {
    const move = (ev: PointerEvent) => {
      const r = square?.getBoundingClientRect()
      if (!r) return
      hsv = {
        ...hsv,
        s: clamp01((ev.clientX - r.left) / r.width),
        v: 1 - clamp01((ev.clientY - r.top) / r.height),
      }
      push()
    }
    move(e)
    followPointer(e, move)
  }

  function onHue(e: Event & { currentTarget: HTMLInputElement }) {
    hsv = { ...hsv, h: Number(e.currentTarget.value) }
    push()
  }
  function onHex(e: Event) {
    let v = (e.target as HTMLInputElement).value.trim().replace(/^#/, "")
    if (/^[0-9a-fA-F]{3}$/.test(v)) v = v.replace(/(.)/g, "$1$1")
    if (/^[0-9a-fA-F]{6}$/.test(v)) onUpdateModelValue?.(`#${v.toLowerCase()}`)
  }
  function enableCustom() {
    onUpdateModelValue?.(colorToHex(modelValue))
  }

  const PICKED = "ring-2 ring-foreground ring-offset-1 ring-offset-background"
</script>

<div {...rest} class={cn("color-field-scope flex flex-col gap-2.5", className)}
  ><div class="flex flex-wrap items-center gap-1.5"
    >{#each COLORS as c (c)}<button
        type="button"
        class={cn("size-6 rounded-[4px] transition-transform hover:scale-110", modelValue === c ? PICKED : "ring-1 ring-border")}
        style:background-color={cssColor(c)}
        title={c}
        aria-label={c}
        onclick={() => onUpdateModelValue?.(c)}
      ></button>{/each}<button
      type="button"
      class={cn("size-6 rounded-[4px] transition-transform hover:scale-110", !isPreset ? PICKED : "ring-1 ring-border")}
      style={!isPreset
        ? `background-color: ${hex};`
        : "background: conic-gradient(from 0deg, red, #ff0, lime, cyan, blue, magenta, red);"}
      title="Custom colour"
      aria-label="Custom colour"
      onclick={enableCustom}
    ></button></div
  >{#if !isPreset}<div class="flex flex-col gap-2"
      ><!-- saturation / value square --><!-- svelte-ignore a11y_no_static_element_interactions --><div
        bind:this={square}
        class="relative h-28 w-full cursor-crosshair touch-none overflow-hidden rounded-md ring-1 ring-border"
        style:background-color={`hsl(${hsv.h} 100% 50%)`}
        onpointerdown={onSquare}
      ><div class="absolute inset-0" style="background: linear-gradient(to right, #fff, rgba(255, 255, 255, 0))"></div><div
          class="absolute inset-0"
          style="background: linear-gradient(to top, #000, rgba(0, 0, 0, 0))"
        ></div><div
          class="pointer-events-none absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_1px_rgba(0,0,0,0.4)]"
          style:left={`${hsv.s * 100}%`}
          style:top={`${(1 - hsv.v) * 100}%`}
        ></div></div
      ><!-- hue --><input
        value={hsv.h}
        type="range"
        name="hue"
        min="0"
        max="360"
        class="dk-hue h-6 w-full cursor-pointer appearance-none"
        oninput={onHue}
      /><!-- hex --><div class="flex items-center gap-2"
        ><span class="size-5 shrink-0 rounded-[4px] ring-1 ring-border" style:background-color={hex}></span><input
          type="text"
          name="hex"
          spellcheck={false}
          autocomplete="off"
          value={hex}
          class="w-full rounded-md border border-edge bg-background/60 px-2 py-1 font-mono text-xs uppercase text-foreground outline-none focus:border-ring"
          onchange={onHex}
        /></div
      ></div
    >{/if}</div
>
