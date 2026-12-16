<!-- App frame: topbar over an aside + content pair, optional statusbar
  under. Regions render only when their slot is filled; the grid adapts. Its
  content is the page's main; inside a page's own main (a docs preview, an
  embedded frame) it is a plain block, the same nodes moved, never
  remounted: a page holds one main. -->
<script lang="ts">
  import { onMount } from "svelte"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { DitherShellProps } from "./props"

  let { frame = false, class: className, topbar, aside, statusbar, children }: DitherShellProps = $props()

  let root: HTMLDivElement | undefined
  let main: HTMLElement | undefined
  /** The plain block the content moved into, inside another main. */
  let block: HTMLDivElement | undefined = $state()
  const contentClass = $derived(cn("min-h-0 min-w-0", !aside && "col-span-2"))

  onMount(() => {
    if (!root?.parentElement?.closest("main,[role=main]") || !main) return
    const div = document.createElement("div")
    div.append(...main.childNodes)
    main.replaceWith(div)
    block = div
  })
  $effect(() => {
    if (block) block.className = contentClass
  })
</script>

<div
  bind:this={root}
  class={cn(
    "grid h-full min-h-0 grid-rows-[auto_minmax(0,1fr)_auto] bg-background text-foreground",
    frame && "overflow-hidden rounded-lg border border-border/60",
    className,
  )}
>{#if topbar}<header class="flex items-center border-b border-border/60">{@render topbar()}</header>{:else}<div aria-hidden="true"></div>{/if}<div class="grid min-h-0 grid-cols-[auto_minmax(0,1fr)]">{@render aside?.()}<main bind:this={main} class={contentClass}>{@render children?.()}</main></div>{#if statusbar}<footer class="flex items-center border-t border-border/60">{@render statusbar()}</footer>{:else}<div aria-hidden="true"></div>{/if}</div>
