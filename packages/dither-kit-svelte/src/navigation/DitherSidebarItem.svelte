<!-- A sidebar row: an icon, its label and a count, marked by a dithered
  rail while active; on the icon rail the label folds into its title and
  the count into a dot. -->
<script lang="ts">
  import { onMount } from "svelte"
  import { paintItemRail } from "@dither-ui/kit/engine/navigation.ts"
  import { cssColor } from "@dither-ui/kit/engine/palette.ts"
  import type { PixelColor } from "@dither-ui/kit/engine/pixel.ts"
  import { onChange } from "../runtime/surface.svelte"
  import { useSidebar } from "./context"
  import type { DitherSidebarItemProps } from "./props"

  let {
    label,
    active = false,
    color = "blue" as PixelColor,
    badge,
    onSelect,
    icon,
    class: className,
    ...rest
  }: DitherSidebarItemProps = $props()

  const sidebar = useSidebar()
  const collapsed = $derived(sidebar.collapsed())
  const compact = $derived(sidebar.compact())
  let rail: HTMLCanvasElement | undefined = $state()

  function paint() {
    const c = rail
    if (c && c.isConnected && active) paintItemRail(c, color, 24)
  }
  onMount(paint)
  onChange(
    () => [active, color],
    () => requestAnimationFrame(paint),
  )
</script>

<button
  {...rest}
  type="button"
  aria-current={active ? "true" : undefined}
  title={collapsed ? label : undefined}
  class={[
    "relative flex items-center rounded-md text-left font-mono transition-colors",
    compact ? "h-7 gap-2 px-2 text-[11px]" : "h-8 gap-2.5 px-2.5 text-[12px]",
    active ? "bg-card text-foreground" : "text-muted-foreground hover:bg-card/60 hover:text-foreground",
    className,
  ]
    .filter(Boolean)
    .join(" ")}
  onclick={() => onSelect?.()}
  >{#if active}<canvas
      bind:this={rail}
      aria-hidden="true"
      class="absolute inset-y-1.5 left-0 w-[2px]"
      style="image-rendering: pixelated"
    ></canvas>{/if}<span class="grid size-4 shrink-0 place-items-center" aria-hidden="true"
    >{#if icon}{@render icon()}{:else}<span class="size-1.5 rounded-[1px] bg-current opacity-70"></span>{/if}</span
  >{#if !collapsed}<span class="min-w-0 flex-1 truncate">{label}</span>{/if}{#if badge !== undefined && !collapsed}<span
      class="shrink-0 rounded border border-border/60 px-1 text-[10px] text-muted-foreground tabular-nums">{badge}</span
    >{:else if badge !== undefined && collapsed}<span
      aria-hidden="true"
      class="absolute top-1.5 right-1.5 size-1.5 rounded-full"
      style="background-color: {cssColor(color)}"
    ></span>{/if}</button
>
