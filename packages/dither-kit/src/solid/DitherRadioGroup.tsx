import { createEffect, createMemo, For, mergeProps, on, onMount } from "solid-js"
import { paintRadio } from "../engine/control-paint"
import { fillOf, type PixelColor } from "../engine/pixel"
import { cn } from "../tailwind/lib"
import type { Option } from "./DitherSelect"
import { rovingKeys } from "../engine/keys"

const CELL = 2

export type DitherRadioGroupProps = {
  options: Option[]
  modelValue: string
  onUpdateModelValue?: (value: string) => void
  color?: PixelColor
  label?: string
  class?: string
}

export default function DitherRadioGroup(raw: DitherRadioGroupProps) {
  const props = mergeProps({ color: "blue" as PixelColor }, raw)

  const btns: HTMLButtonElement[] = []
  const canvases: HTMLCanvasElement[] = []

  const activeIndex = createMemo(() => {
    const i = props.options.findIndex((o) => o.value === props.modelValue)
    return i >= 0 ? i : 0
  })

  function paintAll() {
    const fill = fillOf(props.color)
    const muted = fillOf("grey")
    props.options.forEach((o, i) => {
      const canvas = canvases[i]
      const ctx = canvas?.getContext("2d", { willReadFrequently: true })
      if (!canvas || !ctx) return
      const n = Math.max(4, Math.round(canvas.getBoundingClientRect().width / CELL))
      canvas.width = n
      canvas.height = n
      paintRadio(ctx, n, fill, muted, o.value === props.modelValue)
    })
  }

  function onKeydown(e: KeyboardEvent) {
    const i = rovingKeys(e, props.options, activeIndex())
    if (i < 0) return
    props.onUpdateModelValue?.(props.options[i].value)
    queueMicrotask(() => btns[i]?.focus())
  }

  onMount(() => {
    requestAnimationFrame(paintAll)
    createEffect(
      on([() => props.modelValue, () => props.color, () => props.options], () => queueMicrotask(paintAll), {
        defer: true,
      }),
    )
  })

  return (
    <div role="radiogroup" aria-label={props.label} class={cn("grid gap-3", props.class)} onKeyDown={onKeydown}>
      <For each={props.options}>
        {(o, i) => (
          <button
            ref={(el) => (btns[i()] = el)}
            type="button"
            role="radio"
            aria-checked={o.value === props.modelValue}
            tabindex={i() === activeIndex() ? 0 : -1}
            disabled={o.disabled}
            class="inline-flex min-h-6 items-center gap-2 text-left focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none disabled:pointer-events-none disabled:opacity-40"
            onClick={() => props.onUpdateModelValue?.(o.value)}
          >
            <span class="relative size-4 shrink-0">
              <canvas
                ref={(el) => (canvases[i()] = el)}
                aria-hidden="true"
                class="absolute inset-0 h-full w-full"
                style={{ "image-rendering": "pixelated" }}
              />
            </span>
            <span class="text-[13px] text-foreground">{o.label}</span>
          </button>
        )}
      </For>
    </div>
  )
}
