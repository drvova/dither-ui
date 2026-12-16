<!-- Rotary knob: drag VERTICALLY to change the value (the reliable gesture —
  angle-following wraps badly at the detent), keyboard arrows/PageUp-Down/
  Home-End, `role="slider"` semantics. Indicator line rotates across a 270°
  sweep from -135°. -->
<script lang="ts">
  import { onMount } from "svelte"
  import { sliderKeys } from "@dither-ui/kit/engine/keys.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import { snapStep } from "@dither-ui/kit/engine/control-input.ts"
  import type { KnobProps } from "./props"

  let {
    modelValue = 50,
    onUpdateModelValue,
    min = 0,
    max = 100,
    step = 1,
    size = 72,
    disabled = false,
    label = "Knob",
    class: className,
  }: KnobProps = $props()

  function clampSnap(next: number): number {
    return snapStep(next, step, undefined, min, max)
  }

  const ratio = $derived.by(() => {
    const span = max - min
    return span === 0 ? 0 : (modelValue - min) / span
  })
  const angle = $derived(-135 + ratio * 270)

  let startY = 0
  let startVal = 0
  let dragging = false

  function onPointerDown(e: PointerEvent) {
    if (disabled || e.button !== 0) return
    dragging = true
    startY = e.clientY
    startVal = modelValue
    window.addEventListener("pointermove", onPointerMove)
    window.addEventListener("pointerup", stopDrag)
    window.addEventListener("pointercancel", stopDrag)
  }
  function onPointerMove(e: PointerEvent) {
    if (!dragging) return
    const span = max - min
    const perPx = span / 160 // full sweep ≈ 160px of drag
    onUpdateModelValue?.(clampSnap(startVal + (startY - e.clientY) * perPx))
  }
  function stopDrag() {
    // Nothing to let go of unless a drag began.
    if (!dragging) return
    dragging = false
    window.removeEventListener("pointermove", onPointerMove)
    window.removeEventListener("pointerup", stopDrag)
    window.removeEventListener("pointercancel", stopDrag)
  }
  onMount(() => stopDrag)

  function onKeydown(e: KeyboardEvent) {
    if (disabled) return
    const next = sliderKeys(e, { value: modelValue, step, min, max })
    if (next !== null) onUpdateModelValue?.(clampSnap(next))
  }
</script>

<div class={cn("grid justify-items-center gap-1.5", className)}>
  <div
    role="slider"
    tabindex="0"
    aria-label={label}
    aria-valuemin={min}
    aria-valuemax={max}
    aria-valuenow={modelValue}
    aria-disabled={disabled || undefined}
    style="width: {size}px; height: {size}px"
    class={cn(
      "relative cursor-ns-resize touch-none rounded-full border border-border bg-card/80 outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none",
      disabled && "pointer-events-none opacity-40",
    )}
    onpointerdown={(e) => {
      e.preventDefault()
      onPointerDown(e)
    }}
    onkeydown={onKeydown}
    ><!-- track arc marker --><span
      class="absolute left-1/2 top-1/2 block h-[calc(50%-4px)] w-0.5 origin-bottom -translate-x-1/2 rounded-full bg-accent"
      style="transform-origin: bottom center; transform: translate(-50%, -100%) rotate({angle}deg)"
    ></span><span class="absolute inset-1.5 rounded-full border border-border/60 bg-background/60"></span></div
  ><span class="text-[11px] tabular-nums text-muted-foreground">{modelValue}</span>
</div>
