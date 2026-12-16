<!-- A number typed or stepped: a `role="spinbutton"` field between a
  decrease and an increase key, the arrows stepping it, a blur committing
  what was typed (snapped to the step, held in the bounds). -->
<script lang="ts">
  import { untrack } from "svelte"
  import { CONTROL, CONTROL_BUTTON } from "@dither-ui/kit/tailwind/control.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import { snapStep } from "@dither-ui/kit/engine/control-input.ts"
  import type { DitherNumberFieldProps } from "./props"

  let { modelValue, onUpdateModelValue, min, max, step = 1, label, disabled = false }: DitherNumberFieldProps = $props()

  let text = $state(untrack(() => String(modelValue)))
  // A new value from outside replaces what is typed.
  let last = untrack(() => modelValue)
  $effect(() => {
    const v = modelValue
    if (v === last) return
    last = v
    text = String(v)
  })

  const atMin = $derived(min !== undefined && modelValue <= min)
  const atMax = $derived(max !== undefined && modelValue >= max)

  function clampStep(raw: number): number {
    return snapStep(raw, step, min ?? 0, min, max)
  }

  function set(raw: number) {
    const next = clampStep(raw)
    onUpdateModelValue?.(next)
    text = String(next)
  }

  function onBlur() {
    const parsed = Number.parseFloat(text)
    if (Number.isNaN(parsed)) {
      text = String(modelValue)
      return
    }
    set(parsed)
  }

  function onKeydown(event: KeyboardEvent) {
    if (event.key === "ArrowUp") {
      event.preventDefault()
      set(modelValue + step)
    } else if (event.key === "ArrowDown") {
      event.preventDefault()
      set(modelValue - step)
    }
  }
</script>

<div class="flex items-center gap-2">
  <button
    type="button"
    aria-label="Decrease"
    disabled={disabled || atMin}
    class={cn(
      CONTROL_BUTTON,
      "size-10 rounded-md border border-border text-muted-foreground transition-colors hover:bg-card hover:text-foreground",
    )}
    onclick={() => set(modelValue - step)}
  >
    -
  </button><input
    value={text}
    oninput={(e) => (text = e.currentTarget.value)}
    type="text"
    inputmode="numeric"
    role="spinbutton"
    aria-label={label}
    aria-valuenow={modelValue}
    aria-valuemin={min}
    aria-valuemax={max}
    {disabled}
    class={cn(CONTROL, "w-20 text-center tabular-nums")}
    onblur={onBlur}
    onkeydown={onKeydown}
  /><button
    type="button"
    aria-label="Increase"
    disabled={disabled || atMax}
    class={cn(
      CONTROL_BUTTON,
      "size-10 rounded-md border border-border text-muted-foreground transition-colors hover:bg-card hover:text-foreground",
    )}
    onclick={() => set(modelValue + step)}
  >
    +
  </button>
</div>
