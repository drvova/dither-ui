<!-- The app's side navigation: a header, the items, a footer and a toggle
  that folds it to an icon rail (or away), telling its items so. -->
<script lang="ts">
  import { setContext } from "svelte"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import DitherGradient from "../surfaces/DitherGradient.svelte"
  import { SIDEBAR } from "./context"
  import type { DitherSidebarProps, SidebarContext } from "./props"

  let {
    modelValue = false,
    onUpdateModelValue,
    label = "Sidebar",
    variant = "default",
    collapse = "rail",
    side = "left",
    density = "default",
    toggle = true,
    washColor = "blue",
    class: className,
    header,
    footer,
    children,
  }: DitherSidebarProps = $props()

  /** Items only fold labels in rail mode — a hidden sidebar keeps full labels. */
  const railCollapsed = $derived(collapse === "rail" && modelValue)
  const compact = $derived(density === "compact")
  const hidden = $derived(collapse === "hide" && modelValue)

  const width = $derived(hidden ? "w-0 overflow-hidden border-transparent p-0" : railCollapsed ? "w-14" : "w-56")

  const chrome = $derived.by(() => {
    if (variant === "floating") return "m-2 h-[calc(100%-1rem)] rounded-lg border border-border/60 bg-card/50"
    if (variant === "inset") return "bg-transparent"
    const edge = side === "right" ? "border-l" : "border-r"
    if (variant === "washed") return ["relative isolate overflow-hidden border-border/60", edge]
    return [edge, "border-border/60 bg-background/40"]
  })

  setContext<SidebarContext>(SIDEBAR, { collapsed: () => railCollapsed, compact: () => compact })
</script>

<aside
  aria-label={label}
  class={cn(
    "flex h-full shrink-0 flex-col p-2 transition-[width] duration-200 motion-reduce:transition-none",
    chrome,
    width,
    className,
  )}
  >{#if variant === "washed" && !hidden}<DitherGradient
      from={washColor}
      to="transparent"
      direction="up"
      opacity={0.12}
      cell={4}
      class="-z-10"
    />{/if}{@render header?.()}<nav
    aria-label={label}
    class="mt-2 grid min-h-0 flex-1 content-start gap-0.5 overflow-y-auto">{@render children?.()}</nav
  >{@render footer?.()}{#if collapse === "rail" && toggle}<button
      type="button"
      class="mt-2 flex h-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-card hover:text-foreground"
      aria-label={railCollapsed ? "Expand sidebar" : "Collapse sidebar"}
      aria-expanded={!railCollapsed}
      onclick={() => onUpdateModelValue?.(!modelValue)}
      ><span class="text-[13px]" aria-hidden="true"
        >{railCollapsed ? (side === "right" ? "‹" : "›") : side === "right" ? "›" : "‹"}</span
      ></button
    >{/if}</aside
>
