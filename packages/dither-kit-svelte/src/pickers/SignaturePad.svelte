<!-- Signature pad: pointer drawing on a canvas, the dataURL handed on after
  every stroke (and on clear). A context-less environment keeps the control
  honest by refusing strokes instead of throwing. -->
<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import Button from "../controls/Button.svelte"
  import type { SignaturePadProps } from "./props"

  let {
    width = 420,
    height = 160,
    placeholder = "Sign here",
    disabled = false,
    class: className,
    onUpdateModelValue,
    onChange,
  }: SignaturePadProps = $props()

  /** The button's `size` attribute, as the pad has always rendered it. */
  const SIZE: Record<string, string> = { size: "sm" }

  let canvasEl: HTMLCanvasElement | undefined
  let drawing = false
  let hasContext = false

  function emit(value: string) {
    onUpdateModelValue?.(value)
    onChange?.(value)
  }

  function context(): CanvasRenderingContext2D | null {
    const el = canvasEl
    if (!el) return null
    if (!hasContext) {
      hasContext = el.getContext("2d") !== null
      if (!hasContext) return null
    }
    return el.getContext("2d")
  }

  function localPoint(e: PointerEvent): [number, number] {
    const el = canvasEl
    if (!el) return [0, 0]
    const rect = el.getBoundingClientRect()
    return [e.clientX - rect.left, e.clientY - rect.top]
  }

  function strokeEnd() {
    if (!drawing) return
    drawing = false
    const el = canvasEl
    emit(el ? el.toDataURL("image/png") : "")
  }

  function onPointerDown(e: PointerEvent) {
    e.preventDefault()
    if (disabled || e.button !== 0) return
    const ctx = context()
    if (!ctx) return
    drawing = true
    const [x, y] = localPoint(e)
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(x + 0.01, y) // a dot for a single-tap stroke
    ctx.strokeStyle = "currentColor"
    ctx.lineWidth = 2
    ctx.lineCap = "round"
    ctx.lineJoin = "round"
    ctx.stroke()
  }

  function onPointerMove(e: PointerEvent) {
    if (!drawing) return
    const ctx = context()
    if (!ctx) return
    const [x, y] = localPoint(e)
    ctx.lineTo(x, y)
    ctx.stroke()
  }

  function clear() {
    const el = canvasEl
    const ctx = context()
    if (el && ctx) ctx.clearRect(0, 0, el.width, el.height)
    emit("")
  }
</script>

<div class={cn("grid gap-2", className)}
  ><!-- svelte-ignore a11y_no_interactive_element_to_noninteractive_role --><canvas
    bind:this={canvasEl}
    {width}
    {height}
    aria-label={placeholder}
    role="img"
    class={[
      "w-full cursor-crosshair touch-none rounded-md border border-border bg-background/60 outline-none focus-visible:ring-2 focus-visible:ring-ring",
      disabled && "pointer-events-none opacity-40",
    ]
      .filter(Boolean)
      .join(" ")}
    onpointerdown={onPointerDown}
    onpointermove={onPointerMove}
    onpointerup={strokeEnd}
    onpointerleave={strokeEnd}
    onpointercancel={strokeEnd}
  ></canvas
  ><Button variant="solid" {...SIZE} class="justify-self-start" {disabled} onclick={clear}>Clear</Button></div
>
