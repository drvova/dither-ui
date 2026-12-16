<!-- The panel half of the tabs pattern — id-linked to its tab, kept mounted
  (hidden by `display`) so canvas-heavy content does not repaint on every
  switch. -->
<script lang="ts">
  import { getContext, onMount } from "svelte"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import { TABS } from "./context"
  import type { DitherTabPanelProps, TabsContext } from "./props"

  let { value, class: className, children }: DitherTabPanelProps = $props()

  const ctx = getContext<TabsContext | undefined>(TABS) ?? null
  const active = $derived(ctx?.active() === value)
  onMount(() => ctx?.hold(value))
</script>

<div
  id={ctx ? `${ctx.idBase}-panel-${value}` : undefined}
  role="tabpanel"
  aria-labelledby={ctx ? `${ctx.idBase}-tab-${value}` : undefined}
  class={cn(className)}
  style:display={active ? undefined : "none"}
>
  {@render children?.()}
</div>
