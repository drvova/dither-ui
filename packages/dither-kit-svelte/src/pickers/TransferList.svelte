<!-- Two-panel transfer shuttle: the source pool stays put, the destination
  is the model. Native checkboxes select in both directions, Add/Remove
  move the selection, Add all/Remove all flush. -->
<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { TransferListProps } from "./props"

  let {
    source = [],
    value,
    onUpdateModelValue,
    disabled = false,
    sourceLabel = "Available",
    targetLabel = "Selected",
    class: className,
  }: TransferListProps = $props()

  const panelClass =
    "grid min-h-32 content-start gap-0.5 overflow-auto rounded-md border border-border bg-background/60 p-1"
  const rowClass =
    "flex cursor-pointer items-center gap-2 rounded px-2 py-1.5 text-[13px] transition-colors hover:bg-accent/10 motion-reduce:transition-none"
  const btnClass =
    "rounded border border-border/70 px-2.5 py-1.5 text-[12px] text-muted-foreground transition-colors hover:border-foreground/40 hover:text-foreground disabled:pointer-events-none disabled:opacity-40 motion-reduce:transition-none"

  let sourceSel = $state.raw<Set<string>>(new Set())
  let targetSel = $state.raw<Set<string>>(new Set())

  const target = $derived(value ?? [])
  const available = $derived(source.filter((s) => !target.includes(s)))

  function toggle(side: "source" | "target", item: string, checked: boolean) {
    const next = new Set(side === "source" ? sourceSel : targetSel)
    if (checked) next.add(item)
    else next.delete(item)
    if (side === "source") sourceSel = next
    else targetSel = next
  }

  function add() {
    onUpdateModelValue?.([...target, ...sourceSel])
    sourceSel = new Set<string>()
  }
  function remove() {
    onUpdateModelValue?.(target.filter((t) => !targetSel.has(t)))
    targetSel = new Set<string>()
  }
  function addAll() {
    onUpdateModelValue?.([...target, ...available])
    sourceSel = new Set<string>()
  }
  function removeAll() {
    onUpdateModelValue?.([])
    targetSel = new Set<string>()
  }
</script>

{#snippet panel(side: "source" | "target", label: string, items: readonly string[], held: Set<string>, none: string)}<div
  ><p class="mb-1 text-[11px] uppercase tracking-wider text-muted-foreground">{label}</p><!-- svelte-ignore a11y_role_supports_aria_props_implicit --><ul
      class={panelClass}
      aria-disabled={disabled || undefined}
      >{#if items.length === 0}<li class="px-2 py-1.5 text-[12px] text-muted-foreground">{none}</li>{/if}{#each items as item (item)}<li
          ><label class={rowClass}
            ><input
              type="checkbox"
              class="size-3.5 accent-[currentColor]"
              checked={held.has(item)}
              {disabled}
              onchange={(e) => toggle(side, item, e.currentTarget.checked)}
            />{item}</label
          ></li
        >{/each}</ul
    ></div
  >{/snippet}

<div class={cn("grid gap-3 sm:grid-cols-[1fr_auto_1fr]", className)}
  >{@render panel("source", sourceLabel, available, sourceSel, "Nothing left")}<div
    class="flex flex-row justify-center gap-1.5 sm:flex-col sm:justify-center"
    ><button type="button" class={btnClass} disabled={disabled || sourceSel.size === 0} onclick={add}>Add →</button
    ><button type="button" class={btnClass} disabled={disabled || targetSel.size === 0} onclick={remove}
      >← Remove</button
    ><button type="button" class={btnClass} disabled={disabled || available.length === 0} onclick={addAll}
      >Add all</button
    ><button type="button" class={btnClass} disabled={disabled || target.length === 0} onclick={removeAll}
      >Remove all</button
    ></div
  >{@render panel("target", targetLabel, target, targetSel, "Empty")}</div
>
