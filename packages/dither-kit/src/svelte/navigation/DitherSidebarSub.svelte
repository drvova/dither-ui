<!-- Collapsible sub-menu: a parent row plus indented children behind a rail.
  On the icon rail only the parent icon remains (children need the width). -->
<script lang="ts">
  import { useSidebar } from "./context"
  import type { DitherSidebarSubProps } from "./props"

  let { modelValue = false, label, onUpdateModelValue, icon, children }: DitherSidebarSubProps = $props()

  const sidebar = useSidebar()
  const collapsed = $derived(sidebar.collapsed())
  const compact = $derived(sidebar.compact())
  const uid = $props.id()
  const id = `dk-sidebar-sub-${uid}`
</script>

<div
  ><button
    type="button"
    aria-expanded={modelValue}
    aria-controls={id}
    title={collapsed ? label : undefined}
    class={`flex w-full items-center rounded-md text-left font-mono text-muted-foreground transition-colors hover:bg-card/60 hover:text-foreground ${
      compact ? "h-7 gap-2 px-2 text-[11px]" : "h-8 gap-2.5 px-2.5 text-[12px]"
    }`}
    onclick={() => onUpdateModelValue?.(!modelValue)}
    ><span class="grid size-4 shrink-0 place-items-center" aria-hidden="true"
      >{#if icon}{@render icon()}{:else}<span class="size-1.5 rounded-[1px] bg-current opacity-70"></span>{/if}</span
    >{#if !collapsed}<span class="min-w-0 flex-1 truncate">{label}</span><span
        aria-hidden="true"
        class={`text-[11px] transition-transform duration-200 motion-reduce:transition-none ${
          modelValue ? "rotate-90" : ""
        }`}>›</span
      >{/if}</button
  >{#if !collapsed}<div
      {id}
      class={`grid transition-[grid-template-rows] duration-200 motion-reduce:transition-none ${
        modelValue ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
      }`}
      ><div class="overflow-hidden" inert={!modelValue}
        ><div class="ml-4.5 grid gap-0.5 border-l border-border/60 py-0.5 pl-1.5">{@render children?.()}</div></div
      ></div
    >{/if}</div
>
