<!-- Tabs (`role="tablist"`): the selected tab marked by a dithered strip
  (underline), a boxed chip (segmented) or a dithered wash (washed), moved
  by the arrow keys, Home and End; DitherTabPanel children link to their
  tabs through the context. -->
<script lang="ts">
  import { paintUnderline, paintWash } from "@dither-ui/kit/engine/surface-paint.ts"
  import { tabKeys } from "@dither-ui/kit/engine/keys.ts"
  import { onMount, setContext } from "svelte"
  import { SvelteSet } from "svelte/reactivity"
  import { kitFromSeed } from "@dither-ui/kit/engine/dither-paint.ts"
  import type { PixelColor } from "@dither-ui/kit/engine/pixel.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import { useDitherMatrix } from "../runtime/screen.svelte"
  import { TABS } from "./context"
  import { onChange } from "../runtime/surface.svelte"
  import type { DitherTabsProps, TabItem, TabsContext } from "./props"

  let {
    tabs,
    modelValue,
    variant = "underline",
    orientation = "horizontal",
    color,
    seed,
    class: className,
    onUpdateModelValue,
    children,
  }: DitherTabsProps = $props()

  const s = $derived(seed !== undefined ? kitFromSeed(seed) : null)
  const effColor = $derived<PixelColor>(color ?? s?.hue ?? "blue")
  const matrix = useDitherMatrix(() => seed)

  // An id the server and the browser agree on, where a counter would not.
  const uid = $props.id()
  const idBase = `dk-tabs-${uid}`
  const panels = new SvelteSet<string>()
  const hold = (value: string) => {
    panels.add(value)
    return () => panels.delete(value)
  }
  setContext<TabsContext>(TABS, { active: () => modelValue, idBase, hold })

  const items = $derived<TabItem[]>(tabs.map((t) => (typeof t === "string" ? { value: t } : t)))
  const vertical = $derived(orientation === "vertical")

  let list: HTMLDivElement | undefined
  let canvas: HTMLCanvasElement | undefined = $state()
  const tabRefs: HTMLButtonElement[] = $state([])
  let marker = $state({ left: 0, top: 0, width: 0, height: 0 })

  function measure() {
    if (variant === "segmented") return
    const i = items.findIndex((t) => t.value === modelValue)
    const btn = tabRefs[i]
    if (!btn || !canvas) return
    marker = { left: btn.offsetLeft, top: btn.offsetTop, width: btn.offsetWidth, height: btn.offsetHeight }
    if (variant === "washed") paintWash(canvas, btn.offsetWidth, btn.offsetHeight, effColor, matrix())
    else paintUnderline(canvas, vertical ? btn.offsetHeight : btn.offsetWidth, effColor, vertical, matrix())
  }

  function select(value: string) {
    onUpdateModelValue?.(value)
  }

  function onKeydown(e: KeyboardEvent) {
    const enabled = items.map((t, i) => ({ t, i })).filter(({ t }) => !t.disabled)
    const pos = enabled.findIndex(({ t }) => t.value === modelValue)
    const next = tabKeys(e.key, pos, enabled.length, vertical)
    if (next === null) return
    e.preventDefault()
    const target = enabled[next]!
    select(target.t.value)
    queueMicrotask(() => tabRefs[target.i]?.focus())
  }

  const markerStyle = $derived.by(() => {
    if (variant === "washed")
      return `left: ${marker.left}px; top: ${marker.top}px; width: ${marker.width}px; height: ${marker.height}px`
    return vertical
      ? `left: 0px; top: ${marker.top}px; width: 2px; height: ${marker.height}px`
      : // On the tab's own floor, not the container's: panels nest inside it.
        `left: ${marker.left}px; top: ${marker.top + marker.height - 2}px; width: ${marker.width}px; height: 2px`
  })

  onMount(() => {
    let ro: ResizeObserver | null = null
    requestAnimationFrame(() => {
      measure()
      if (typeof ResizeObserver !== "undefined") {
        ro = new ResizeObserver(measure)
        if (list) ro.observe(list)
      }
    })
    return () => ro?.disconnect()
  })
  onChange(
    () => [modelValue, tabs, effColor, variant, orientation, matrix()],
    () => queueMicrotask(measure),
  )
</script>

<div class={cn("relative", vertical ? "flex gap-4" : "", className)}>
  <!-- The keys move between the tabs, each a focusable button. -->
  <!-- svelte-ignore a11y_interactive_supports_focus -->
  <div
    bind:this={list}
    role="tablist"
    aria-orientation={orientation}
    class={cn(
      vertical ? "relative flex flex-col" : "relative flex",
      variant === "segmented"
        ? ["gap-1 rounded-md border border-border/60 p-1", !vertical && "items-center"]
        : variant === "underline"
          ? vertical
            ? "gap-1 pl-3"
            : "gap-4"
          : "gap-1",
    )}
    onkeydown={onKeydown}
  >
    {#each items as t, i (i)}<button
        id={`${idBase}-tab-${t.value}`}
        bind:this={tabRefs[i]}
        type="button"
        role="tab"
        aria-selected={t.value === modelValue}
        aria-controls={panels.has(t.value) ? `${idBase}-panel-${t.value}` : undefined}
        tabindex={t.value === modelValue ? 0 : -1}
        disabled={t.disabled}
        class={cn(
          "relative z-10 flex items-center gap-1.5 text-[12px] transition-colors focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none disabled:pointer-events-none disabled:opacity-40",
          variant === "underline" ? (vertical ? "rounded-md px-2 py-1.5 text-left" : "pb-2") : "rounded px-2.5 py-1 text-left",
          t.value === modelValue
            ? variant === "segmented"
              ? "bg-card text-foreground"
              : "text-foreground"
            : "text-muted-foreground hover:text-foreground",
        )}
        onclick={() => select(t.value)}
        >{t.label ?? t.value}{" "}{#if t.badge !== undefined}<span
            class="rounded border border-border/60 px-1 text-[10px] text-muted-foreground tabular-nums">{t.badge}</span
          >{/if}</button
      >{/each}{#if variant !== "segmented"}<canvas
        bind:this={canvas}
        aria-hidden="true"
        class={cn(
          "absolute transition-[left,top,width,height] ease-[var(--ease-pill)] duration-[var(--duration-pill)] motion-reduce:transition-none",
          variant === "washed" && "rounded",
        )}
        style={`image-rendering: pixelated; ${markerStyle}`}
      ></canvas>{/if}
  </div>{@render children?.()}
</div>
