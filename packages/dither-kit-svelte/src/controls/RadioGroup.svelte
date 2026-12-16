<!-- One choice of several: `role="radiogroup"` of `role="radio"` buttons,
  the arrows roving between them, each a pixel ring with a dithered dot
  when chosen. -->
<script lang="ts" module>
  const CELL = 2
</script>

<script lang="ts">
  import { paintRadio } from "@dither-ui/kit/engine/control-paint.ts"
  import { onMount } from "svelte"
  import { rovingKeys } from "@dither-ui/kit/engine/keys.ts"
  import { fillOf } from "@dither-ui/kit/engine/pixel.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { DitherRadioGroupProps } from "./props"

  let {
    options,
    modelValue,
    onUpdateModelValue,
    color = "blue",
    label,
    class: className,
  }: DitherRadioGroupProps = $props()

  const btns: HTMLButtonElement[] = []
  const canvases: HTMLCanvasElement[] = []

  const activeIndex = $derived.by(() => {
    const i = options.findIndex((o) => o.value === modelValue)
    return i >= 0 ? i : 0
  })

  function paintAll() {
    const fill = fillOf(color)
    const muted = fillOf("grey")
    options.forEach((o, i) => {
      const canvas = canvases[i]
      const ctx = canvas?.getContext("2d", { willReadFrequently: true })
      if (!canvas || !ctx) return
      const n = Math.max(4, Math.round(canvas.getBoundingClientRect().width / CELL))
      canvas.width = n
      canvas.height = n
      paintRadio(ctx, n, fill, muted, o.value === modelValue)
    })
  }

  function onKeydown(e: KeyboardEvent) {
    const i = rovingKeys(e, options, activeIndex)
    if (i < 0) return
    onUpdateModelValue?.(options[i]!.value)
    queueMicrotask(() => btns[i]?.focus())
  }

  onMount(() => {
    requestAnimationFrame(paintAll)
  })
  // Repaints on a new choice, colour or list, after the first frame's.
  let mounted = false
  $effect(() => {
    void [modelValue, color, options]
    if (!mounted) return void (mounted = true)
    queueMicrotask(paintAll)
  })
</script>

<!-- The radios are its stops (one at a time, roving), never the group. -->
<!-- svelte-ignore a11y_interactive_supports_focus -->
<div role="radiogroup" aria-label={label} class={cn("grid gap-3", className)} onkeydown={onKeydown}>
  {#each options as o, i (o)}
    <button
      {@attach (el: HTMLButtonElement) => void (btns[i] = el)}
      type="button"
      role="radio"
      aria-checked={o.value === modelValue}
      tabindex={i === activeIndex ? 0 : -1}
      disabled={o.disabled}
      class="inline-flex min-h-6 items-center gap-2 text-left focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none disabled:pointer-events-none disabled:opacity-40"
      onclick={() => onUpdateModelValue?.(o.value)}
      ><span class="relative size-4 shrink-0"
        ><canvas
          {@attach (el: HTMLCanvasElement) => void (canvases[i] = el)}
          aria-hidden="true"
          class="absolute inset-0 h-full w-full"
          style="image-rendering: pixelated"
        ></canvas></span
      ><span class="text-[13px] text-foreground">{o.label}</span></button
    >
  {/each}
</div>
