<!-- HSV colour field: a saturation/value plane over the current hue, a hue
  strip and a hex readout input, pointer-driven, the arrows nudging either.
  The model is the hex string. -->
<script lang="ts">
  import {
    HUE_STRIP,
    hexDraft,
    hueHex,
    hueKey,
    pickerHsv,
    planeHex,
    planeKey,
    planePaint,
  } from "@dither-ui/kit/engine/color-pick.ts"
  import { hsvToHex } from "@dither-ui/kit/engine/palette.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { ColorPickerProps } from "./props"

  let { modelValue = "#5227FF", disabled = false, class: className, onUpdateModelValue }: ColorPickerProps = $props()
  const emit = (value: string) => onUpdateModelValue?.(value)

  const hsv = $derived(pickerHsv(modelValue))
  const hueColor = $derived(hsvToHex(hsv[0], 1, 1))
  const planeCursor = $derived({ s: hsv[1] * 100, v: hsv[2] * 100 })

  let planeEl: HTMLDivElement | undefined
  let hueEl: HTMLDivElement | undefined

  function fromPlane(e: PointerEvent) {
    const el = planeEl
    if (!el || disabled) return
    emit(planeHex(hsv[0], e.clientX, e.clientY, el.getBoundingClientRect()))
  }

  function fromHue(e: PointerEvent) {
    const el = hueEl
    if (!el || disabled) return
    emit(hueHex(hsv, e.clientX, el.getBoundingClientRect()))
  }

  function track(onMove: (e: PointerEvent) => void) {
    const stop = () => {
      window.removeEventListener("pointermove", onMove)
      window.removeEventListener("pointerup", stop)
      window.removeEventListener("pointercancel", stop)
    }
    window.addEventListener("pointermove", onMove)
    window.addEventListener("pointerup", stop)
    window.addEventListener("pointercancel", stop)
  }

  function onPlaneDown(e: PointerEvent) {
    e.preventDefault()
    if (disabled || e.button !== 0) return
    fromPlane(e)
    track(fromPlane)
  }

  function onHueDown(e: PointerEvent) {
    e.preventDefault()
    if (disabled || e.button !== 0) return
    fromHue(e)
    track(fromHue)
  }

  function onPlaneKeydown(e: KeyboardEvent) {
    if (disabled) return
    const next = planeKey(e, hsv)
    if (next === null) return
    e.preventDefault()
    emit(next)
  }

  function onHueKeydown(e: KeyboardEvent) {
    const next = hueKey(e, hsv)
    if (next === null) return
    e.preventDefault()
    emit(next)
  }

  function onHexInput(value: string) {
    const draft = hexDraft(value)
    if (draft !== null) emit(draft)
  }
</script>

<div class={cn("grid w-60 gap-2", disabled && "opacity-40", className)}
  ><!-- svelte-ignore a11y_role_has_required_aria_props --><div
    bind:this={planeEl}
    role="slider"
    tabindex="0"
    aria-label="Saturation and brightness"
    aria-valuetext={modelValue}
    aria-disabled={disabled || undefined}
    class="relative h-36 w-full cursor-crosshair touch-none rounded-md border border-border outline-none focus-visible:ring-2 focus-visible:ring-ring"
    style={`background: ${planePaint(hueColor)}`}
    onpointerdown={onPlaneDown}
    onkeydown={onPlaneKeydown}
    ><span
      class="pointer-events-none absolute size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow"
      style={`left: ${planeCursor.s}%; top: ${100 - planeCursor.v}%; background: ${modelValue}`}
    ></span></div
  ><div
    bind:this={hueEl}
    role="slider"
    tabindex="0"
    aria-label="Hue"
    aria-valuemin={0}
    aria-valuemax={360}
    aria-valuenow={Math.round(hsv[0])}
    aria-disabled={disabled || undefined}
    class="relative h-4 w-full cursor-ew-resize touch-none rounded-full border border-border outline-none focus-visible:ring-2 focus-visible:ring-ring"
    style={`background: ${HUE_STRIP}`}
    onpointerdown={onHueDown}
    onkeydown={onHueKeydown}
    ><span
      class="pointer-events-none absolute left-0 top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow"
      style={`margin-left: ${(hsv[0] / 360) * 100}%; background: ${hueColor}`}
    ></span></div
  ><label class="flex items-center gap-2 text-[12px] text-muted-foreground"
    >Hex<input
      value={modelValue}
      {disabled}
      spellcheck={false}
      class="min-h-8 flex-1 rounded border border-border/70 bg-transparent px-2 font-mono text-[12.5px] uppercase text-foreground outline-none focus-visible:border-ring motion-reduce:transition-none"
      oninput={(e) => onHexInput(e.currentTarget.value)}
    /></label
  ></div
>
