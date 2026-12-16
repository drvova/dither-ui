<!-- Permanent icon rail — the whole nav in 56px. Provides the sidebar's
  collapsed context, so DitherSidebarItem children fold their labels
  automatically; wrap items in DitherTooltip to carry the labels. -->
<script lang="ts">
  import { setContext } from "svelte"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import { SIDEBAR } from "./context"
  import type { DitherRailProps, SidebarContext } from "./props"

  let { label = "Rail", side = "left", class: className, header, footer, children }: DitherRailProps = $props()

  const edge = $derived(side === "right" ? "border-l" : "border-r")

  setContext<SidebarContext>(SIDEBAR, { collapsed: () => true, compact: () => false })
</script>

<aside
  aria-label={label}
  class={cn("flex h-full w-14 shrink-0 flex-col p-2", edge, "border-border/60 bg-background/40", className)}
  >{@render header?.()}<nav
    aria-label={label}
    class="mt-2 grid min-h-0 flex-1 content-start gap-0.5 overflow-y-auto">{@render children?.()}</nav
  >{@render footer?.()}</aside
>
