<!-- The kit's key: a `<button>` on a dithered fill printed by the
  stylesheet, at rest and (live) hovered and pressed, a glow beside it when
  it blooms, or a precompiled image in their place. -->
<script lang="ts">
  import { kitFromSeed } from "@dither-ui/kit/engine/dither-paint.ts"
  import { labelFill, labelPaint } from "@dither-ui/kit/engine/label-fill.ts"
  import {
    fillOf,
    pixelBloomStyle,
    screenMatrix,
    type PixelBloomInput,
    type PixelColor,
  } from "@dither-ui/kit/engine/pixel.ts"
  import { precompiledSrc } from "@dither-ui/kit/engine/precompile.ts"
  import { CONTROL_BUTTON } from "@dither-ui/kit/tailwind/control.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import LabelFill from "../runtime/LabelFill.svelte"
  import type { ButtonVariant, DitherButtonProps } from "./props"

  /** The key's height at rest in px (`min-h-10`): its gradient's rows until
   * its box reports a taller one. */
  const HEIGHT = 40

  /** The fill's intensity at rest, hovered and pressed. */
  const STATES = [0, 1, 1.5]

  let {
    color: colorProp,
    variant: variantProp,
    bloom: bloomProp,
    cell: cellProp,
    seed,
    type = "button",
    loading = false,
    disabled = false,
    class: className,
    renderMode = "live",
    precompiled: precompiledProp,
    children,
    ...rest
  }: DitherButtonProps = $props()

  const s = $derived(seed !== undefined ? kitFromSeed(seed) : null)
  const precompiled = $derived(precompiledSrc(precompiledProp))
  const color = $derived<PixelColor>(colorProp ?? s?.hue ?? "blue")
  const variant = $derived<ButtonVariant>(variantProp ?? s?.variant ?? "gradient")
  const matrix = $derived(screenMatrix("bayer", seed))
  // A bright fill takes black ink: the theme's would sink under AA. The fill
  // prints at the same call's tone.
  const darkInk = $derived(labelFill(fillOf(color), variant, "premultiplied", matrix).darkInk)
  const bloom = $derived<PixelBloomInput>(bloomProp ?? (seed !== undefined ? seed : "off"))
  const cell = $derived(cellProp ?? s?.cell ?? 2)
  // The fill as tone classes, at rest and (live) hovered and pressed: the
  // stylesheet steps between them, so nothing paints on the page.
  const paint = (rows: number) =>
    (renderMode === "static" ? STATES.slice(0, 1) : STATES).map((intensity) =>
      labelPaint(fillOf(color), variant, "premultiplied", matrix, rows, intensity),
    )
  const bloomStyle = $derived(pixelBloomStyle(bloom))
  const glow = $derived(
    bloomStyle && {
      filter: bloomStyle.filter,
      opacity: String(bloomStyle.opacity),
      "mix-blend-mode": bloomStyle.mixBlendMode,
    },
  )
  const css = (vars: Record<string, string>) =>
    Object.entries(vars)
      .map(([k, v]) => `${k}: ${v}`)
      .join("; ")
</script>

<button
  {...rest}
  {type}
  disabled={loading || disabled}
  aria-busy={loading || undefined}
  class={cn(
    CONTROL_BUTTON,
    "relative isolate inline-flex min-h-10 items-center justify-center gap-2 overflow-hidden rounded-md px-4 py-2 font-mono text-xs text-foreground transition-[opacity,scale] active:scale-[0.96] motion-reduce:transition-none",
    darkInk && "text-black",
    className,
  )}
  >{#if precompiled}<img
      src={precompiled}
      alt=""
      aria-hidden="true"
      class="absolute inset-0 -z-10 h-full w-full object-fill"
      style="image-rendering: pixelated"
    />{#if glow}<img
        src={precompiled}
        alt=""
        aria-hidden="true"
        class="pointer-events-none absolute inset-0 -z-10 h-full w-full object-fill"
        style={css({ "image-rendering": "auto", ...glow })}
      />{/if}{:else}<LabelFill {paint} height={HEIGHT} {cell} />{#if glow}<LabelFill
        {paint}
        height={HEIGHT}
        {cell}
        style={glow}
      />{/if}{/if}{#if loading}<span aria-hidden="true" class="relative grid grid-cols-3 gap-0.5"
      >{#each [1, 2, 3] as n (n)}<span class="size-1 bg-current opacity-70"></span>{/each}</span
    >{/if}<span class="relative">{@render children?.()}</span></button
>
