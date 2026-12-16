<!-- Compact notification cards that spring from a stacked summary into a
  readable list on hover, focus or tap: tap pins the list open (the model),
  hover and focus expand transiently. Three collapsed silhouettes share one
  expansion: stack (peeked edges), fan (rotated hand), condensed (tight
  slivers). Cards change places on the reorder role (`--ease-reorder`) with
  a per-card stagger; reduced motion snaps. -->
<script lang="ts">
  import { stackCardStyle, stackHeight } from "@dither-ui/kit/engine/notification-stack.ts"
  import { cssColor } from "@dither-ui/kit/engine/palette.ts"
  import { CONTROL_BUTTON } from "@dither-ui/kit/tailwind/control.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import Presence from "../runtime/Presence.svelte"
  import { styleOf } from "../runtime/style"
  import type { NotificationStackProps } from "./props"
  import "@dither-ui/kit/engine/NotificationStack.css"

  let {
    items,
    modelValue = false,
    onUpdateModelValue,
    maxVisible = 3,
    collapsedLabel = "Notifications",
    expandedLabel = "View all",
    emptyLabel = "All caught up",
    variant = "stack",
    color = "blue",
    onViewall,
    class: className,
  }: NotificationStackProps = $props()

  let hovering = $state(false)
  let focused = $state(false)
  const visible = $derived(items.slice(0, Math.max(1, maxVisible)))
  const expanded = $derived(modelValue || hovering || focused)
  const height = $derived(stackHeight(visible.length, expanded, variant))
</script>

<div
  class={cn("w-72 font-mono select-none", className)}
  role="group"
  aria-label={collapsedLabel}
  onpointerenter={() => (hovering = true)}
  onpointerleave={() => (hovering = false)}
  onfocusin={() => (focused = true)}
  onfocusout={() => (focused = false)}
  ><div class="flex h-7 items-center justify-between gap-2 px-1"
    ><span class="flex items-center gap-1.5 text-[11px] text-muted-foreground"
      >{collapsedLabel}{#if items.length}<span
          class="rounded-full border border-border/60 bg-background/60 px-1.5 text-[9px] tabular-nums"
          >{items.length}</span
        >{/if}</span
    ><Presence name="dk-ns-fade" when={expanded && items.length > 0}
      >{#snippet children(attach)}<button
          {@attach attach}
          type="button"
          class={cn(
            CONTROL_BUTTON,
            "rounded-md px-1.5 py-0.5 text-[10px] text-muted-foreground transition-colors hover:text-foreground",
          )}
          onclick={() => onViewall?.()}>{expandedLabel} →</button
        >{/snippet}</Presence
    ></div
  >{#if visible.length}<div
      class="relative transition-[height] ease-[var(--ease-reorder)] duration-[var(--duration-reorder)] motion-reduce:transition-none"
      style="height: {height}px"
      >{#each visible as item, i (item)}<!-- svelte-ignore a11y_no_static_element_interactions, a11y_click_events_have_key_events --><svelte:element
          this={i === 0 ? "button" : "div"}
          type={i === 0 ? "button" : undefined}
          aria-expanded={i === 0 ? modelValue : undefined}
          aria-label={i === 0 ? collapsedLabel : undefined}
          class={`absolute inset-x-0 top-0 flex h-16 items-center gap-2.5 overflow-hidden rounded-lg border border-border/60 bg-card px-3 text-left transition-[transform,opacity] ease-[var(--ease-reorder)] duration-[var(--duration-reorder)] motion-reduce:transition-none ${
            i === 0 ? CONTROL_BUTTON : ""
          }`}
          style={styleOf(stackCardStyle(i, visible.length, expanded, variant))}
          aria-hidden={i > 0 && !expanded ? "true" : undefined}
          onclick={() => i === 0 && onUpdateModelValue?.(!modelValue)}
          ><span
            aria-hidden="true"
            class="grid size-8 shrink-0 place-items-center rounded-md border border-border/60 bg-background/60 text-[13px]"
            style="color: {cssColor(item.color ?? color)}"
            >{#if item.icon}{item.icon}{:else}<span
                class="size-2 rounded-[2px]"
                style="background: {cssColor(item.color ?? color)}"
              ></span>{/if}</span
          ><span class="min-w-0 flex-1"
            ><span class="flex items-baseline justify-between gap-2"
              ><span class="truncate text-[12px] text-foreground">{item.title}</span>{#if item.time}<span
                  class="shrink-0 text-[9px] text-muted-foreground">{item.time}</span
                >{/if}</span
            >{#if item.body}<span class="mt-0.5 block truncate text-[11px] text-muted-foreground">{item.body}</span
              >{/if}</span
          ></svelte:element
        >{/each}</div
    >{:else}<div
      class="flex h-16 items-center justify-center rounded-lg border border-border/60 bg-card/60 text-[12px] text-muted-foreground"
    >{emptyLabel}</div>{/if}</div
>
