import { createEffect, createMemo, type JSX, mergeProps, on, onMount, splitProps } from "solid-js"
import { paintCheckbox } from "../engine/control-paint"
import { kitFromSeed } from "../engine/dither-paint"
import { fillOf, type PixelColor } from "../engine/pixel"
import { CONTROL_BUTTON } from "../tailwind/control"
import { cn } from "../tailwind/lib"
import { useDitherMatrix } from "./runtime/screen"

const CELL = 2

type Own = {
  modelValue: boolean
  onUpdateModelValue?: (value: boolean) => void
  /** @default "blue" */
  color?: PixelColor
  seed?: number
  disabled?: boolean
  class?: string
}
const OWN = [
  "modelValue",
  "onUpdateModelValue",
  "color",
  "seed",
  "disabled",
  "class",
  "children",
] as const satisfies readonly (keyof Own | "children")[]

/** Everything a `<button>` takes (listeners, ARIA) reaches the button. */
export type DitherCheckboxProps = Own & Omit<JSX.ButtonHTMLAttributes<HTMLButtonElement>, keyof Own>

export default function DitherCheckbox(raw: DitherCheckboxProps) {
  const merged = mergeProps({ disabled: false }, raw)
  const [props, rest] = splitProps(merged, OWN)
  const s = createMemo(() => (props.seed !== undefined ? kitFromSeed(props.seed) : null))
  const color = createMemo<PixelColor>(() => props.color ?? s()?.hue ?? "blue")
  const matrix = useDitherMatrix(() => props.seed)

  let box: HTMLSpanElement | undefined
  let canvas: HTMLCanvasElement | undefined

  function paint() {
    const ctx = canvas?.getContext("2d", { willReadFrequently: true })
    if (!box || !canvas || !ctx) return
    const n = Math.max(4, Math.round(box.getBoundingClientRect().width / CELL))
    canvas.width = n
    canvas.height = n
    paintCheckbox(ctx, n, fillOf(color()), fillOf("grey"), props.modelValue, matrix())
  }

  onMount(() => {
    requestAnimationFrame(paint)
    createEffect(on([() => props.modelValue, color, matrix], paint, { defer: true }))
  })

  return (
    <button
      {...rest}
      type="button"
      role="checkbox"
      aria-checked={props.modelValue}
      disabled={props.disabled}
      class={cn(CONTROL_BUTTON, "relative inline-flex min-h-10 items-center gap-2 text-left", props.class)}
      // Its own listener, beside any `onClick` handed in with the rest.
      on:click={() => props.onUpdateModelValue?.(!props.modelValue)}
    >
      <span ref={(el) => (box = el)} class="relative size-4 shrink-0">
        <canvas
          ref={(el) => (canvas = el)}
          aria-hidden="true"
          class="absolute inset-0 h-full w-full"
          style={{ "image-rendering": "pixelated" }}
        />
      </span>
      <span class="text-[13px] text-foreground">{props.children}</span>
    </button>
  )
}
