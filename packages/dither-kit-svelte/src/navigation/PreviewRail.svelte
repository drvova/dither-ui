<!-- Codex-style navigation rail — compact ticks swell into a pyramid around
  the pointer and float a destination preview beside the hovered or focused
  tick. Reduced motion keeps the ticks still; the preview remains. -->
<script lang="ts">
  import { nearestTick, railTickWidth } from "@dither-ui/kit/engine/navigation.ts"
  import { cssColor } from "@dither-ui/kit/engine/palette.ts"
  import { pixelPrefersReducedMotion } from "@dither-ui/kit/engine/pixel.ts"
  import { POPOVER } from "@dither-ui/kit/tailwind/control.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { PreviewRailProps } from "./props"

  let {
    items,
    modelValue,
    range = 56,
    side = "left",
    class: className,
    onUpdateModelValue,
    preview,
  }: PreviewRailProps = $props()

  let rail: HTMLElement | undefined = $state()
  let py = $state<number | null>(null)
  let focusIndex = $state<number | null>(null)
  // Asked once, by the first pointer over the rail: a server render has no
  // media to ask.
  let still: boolean | undefined

  function track(e: PointerEvent) {
    const r = rail?.getBoundingClientRect()
    if (r) py = e.clientY - r.top
  }
  function onFocusin(e: FocusEvent) {
    const b = (e.target as HTMLElement).closest("button")
    focusIndex = b ? Number(b.dataset.i) : null
  }

  const centerOf = (i: number) => {
    const b = rail?.querySelectorAll("button")[i] as HTMLElement | undefined
    return b ? b.offsetTop + b.offsetHeight / 2 : null
  }
  const widthOf = (i: number) => {
    const at = py
    return railTickWidth(
      items[i]?.value === modelValue,
      at === null || (still ??= pixelPrefersReducedMotion()) ? null : { at, center: centerOf(i), range },
    )
  }
  const previewIndex = $derived.by(() => {
    if (focusIndex !== null) return focusIndex
    const at = py
    if (at === null) return null
    return nearestTick(
      at,
      items.map((_, i) => centerOf(i)),
    )
  })
  const shown = $derived(previewIndex === null ? null : (items[previewIndex] ?? null))
  const previewTop = $derived(previewIndex === null ? 0 : (centerOf(previewIndex) ?? 0))
</script>

<nav
  bind:this={rail}
  class={cn("relative inline-flex flex-col gap-2 py-1", className)}
  aria-label="Preview rail"
  onpointermove={track}
  onpointerleave={() => (py = null)}
  onfocusin={onFocusin}
  onfocusout={() => (focusIndex = null)}
  >{#each items as it, i (i)}<button
      type="button"
      data-i={i}
      aria-label={it.hint ? `${it.label} — ${it.hint}` : it.label}
      aria-current={it.value === modelValue ? "page" : undefined}
      class={cn(
        "flex h-4 w-9 items-center rounded-md px-1 hover:bg-card/60",
        side === "right" ? "justify-end" : "justify-start",
      )}
      onclick={() => onUpdateModelValue?.(it.value)}
      ><span
        aria-hidden="true"
        class="h-0.5 rounded-full bg-foreground/30 transition-[width] duration-150 ease-out motion-reduce:transition-none"
        style={`width: ${widthOf(i)}px${it.value === modelValue ? `; background: ${cssColor(it.color ?? "blue")}` : ""}`}
      ></span></button
    >{/each}{#if shown}<div
      aria-hidden="true"
      class={cn(
        POPOVER,
        "pointer-events-none absolute z-10 whitespace-nowrap px-3 py-2 transition-[top] ease-[var(--ease-pill)] duration-[var(--duration-pill)] motion-reduce:transition-none",
        side === "right" ? "right-full mr-2" : "left-full ml-2",
      )}
      style="transform: translateY(-50%); top: {previewTop}px"
      >{#if preview}{@render preview({ item: shown })}{:else}<div class="text-[12px] font-medium text-foreground"
          >{shown.label}</div
        >{#if shown.hint}<p class="mt-0.5 text-[11px] text-muted-foreground">{shown.hint}</p>{/if}{/if}</div
    >{/if}</nav
>
