<!-- Drag-to-scrub numeric field: the grip is a real `role="slider"`
  (arrows, PageUp/Down and Home/End work without a pointer) and the
  read-only input stays selectable for copying. Values snap to `step`. -->
<script lang="ts">
  import { sliderKeys } from "@dither-ui/kit/engine/keys.ts"
  import { showStepped, snapToStep } from "@dither-ui/kit/engine/pick.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import Input from "../controls/Input.svelte"
  import Icon from "../primitives/Icon.svelte"
  import type { ScrubInputProps } from "./props"

  let {
    modelValue = 0,
    min = 0,
    max = 100,
    step = 1,
    disabled = false,
    class: className,
    onUpdateModelValue,
    ...rest
  }: ScrubInputProps = $props()

  const display = $derived(showStepped(modelValue, step))
  const clampSnap = (next: number) => snapToStep(next, { step, min, max })

  let startX = 0
  let startVal = 0
  let dragging = false

  function onPointerDown(e: PointerEvent) {
    e.preventDefault()
    if (disabled || e.button !== 0) return
    dragging = true
    startX = e.clientX
    startVal = modelValue
    window.addEventListener("pointermove", onPointerMove)
    window.addEventListener("pointerup", onPointerUp)
    window.addEventListener("pointercancel", onPointerUp)
  }
  function onPointerMove(e: PointerEvent) {
    if (!dragging) return
    onUpdateModelValue?.(clampSnap(startVal + (e.clientX - startX) * step))
  }
  function onPointerUp() {
    dragging = false
    window.removeEventListener("pointermove", onPointerMove)
    window.removeEventListener("pointerup", onPointerUp)
    window.removeEventListener("pointercancel", onPointerUp)
  }
  $effect(() => onPointerUp)

  function onKeydown(e: KeyboardEvent) {
    if (disabled) return
    const next = sliderKeys(e, { value: modelValue, step, min, max })
    if (next !== null) onUpdateModelValue?.(clampSnap(next))
  }
</script>

<div class={cn("flex items-stretch gap-1", className)}
  ><Input
    {...rest}
    readonly
    modelValue={display}
    {disabled}
    class="flex-1 cursor-ew-resize text-right tabular-nums"
  /><button
    type="button"
    role="slider"
    aria-label="Scrub value"
    aria-valuemin={min}
    aria-valuemax={max}
    aria-valuenow={modelValue}
    aria-valuetext={display}
    aria-disabled={disabled}
    {disabled}
    class="grid w-7 shrink-0 cursor-ew-resize touch-none place-items-center rounded-md border border-border/60 text-muted-foreground transition-colors hover:text-foreground motion-reduce:transition-none"
    onpointerdown={onPointerDown}
    onkeydown={onKeydown}><Icon name="GripVertical" size={14} /></button
  ></div
>
