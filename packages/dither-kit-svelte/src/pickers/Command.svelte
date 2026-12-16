<!-- Command palette: type to filter, arrows to walk, Enter runs, Escape
  leaves; Tab never leaves it. Opened and closed by its owner, as a
  dialog is, in a portal of its own. -->
<script lang="ts">
  import { isTab } from "@dither-ui/kit/engine/keys.ts"
  import { filterByQuery, groupItems } from "@dither-ui/kit/engine/pick.ts"
  import { CONTROL_BUTTON, POPOVER } from "@dither-ui/kit/tailwind/control.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import { untrack } from "svelte"
  import Portal from "../primitives/Portal.svelte"
  import type { CommandItem, DitherCommandProps } from "./props"

  let {
    open,
    items,
    placeholder = "Type a command…",
    empty = "No results.",
    class: className,
    onClose,
    onSelect,
  }: DitherCommandProps = $props()

  const uid = $props.id()
  const idBase = `dk-command-${uid}`
  let query = $state("")
  let active = $state(0)
  let input = $state<HTMLInputElement>()
  let previousFocus: HTMLElement | null = null

  const groups = $derived(groupItems(filterByQuery(items, query, (i) => i.label)))
  const flat = $derived([...groups.values()].flat())

  // svelte-ignore state_referenced_locally
  let wasOpen = open
  $effect(() => {
    const now = open
    if (now === wasOpen) return
    wasOpen = now
    untrack(() => {
      if (now) {
        previousFocus = document.activeElement as HTMLElement | null
        query = ""
        active = 0
        queueMicrotask(() => input?.focus())
      } else {
        previousFocus?.focus()
        previousFocus = null
      }
    })
  })
  let lastQuery = ""
  $effect(() => {
    if (query === lastQuery) return
    lastQuery = query
    active = 0
  })

  function pick(value: string) {
    onSelect?.(value)
    onClose?.()
  }
  function onKeydown(e: KeyboardEvent) {
    if (e.key === "Escape") {
      e.stopPropagation()
      onClose?.()
      return
    }
    // Modal: Tab never leaves the palette — the input is its one field and
    // the list is driven by the arrow keys.
    if (isTab(e)) {
      e.preventDefault()
      input?.focus()
      return
    }
    const n = flat.length
    if (!n) return
    if (e.key === "ArrowDown") (e.preventDefault(), (active = (active + 1) % n))
    else if (e.key === "ArrowUp") (e.preventDefault(), (active = (active - 1 + n) % n))
    else if (e.key === "Home") (e.preventDefault(), (active = 0))
    else if (e.key === "End") (e.preventDefault(), (active = n - 1))
    else if (e.key === "Enter") {
      e.preventDefault()
      const item = flat[active]
      if (item) pick(item.value)
    }
  }
  const indexOf = (item: CommandItem) => flat.indexOf(item)
</script>

<Portal
  >{#if open}<!-- svelte-ignore a11y_no_static_element_interactions --><div
      class="fixed inset-0 z-50 grid place-items-start justify-center pt-[18vh]"
      onkeydown={onKeydown}
    ><!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions --><div
        class="absolute inset-0 bg-background/70 backdrop-blur-[2px]"
        aria-hidden="true"
        onclick={() => onClose?.()}
      ></div
      ><div
        role="dialog"
        aria-modal="true"
        aria-label={placeholder}
        class={cn("relative w-[min(92vw,480px)] overflow-hidden font-mono", POPOVER, className)}
      ><div class="flex items-center gap-2 border-b border-border/60 px-3"
          ><span class="text-[12px] text-muted-foreground" aria-hidden="true">›</span><input
            bind:this={input}
            value={query}
            oninput={(e) => (query = e.currentTarget.value)}
            type="text"
            role="combobox"
            aria-expanded={true}
            aria-controls={`${idBase}-list`}
            aria-activedescendant={flat[active] ? `${idBase}-${indexOf(flat[active])}` : undefined}
            {placeholder}
            class="h-11 w-full bg-transparent text-[13px] text-foreground outline-none placeholder:text-placeholder"
          /><span class="rounded border border-border/60 px-1 text-[9px] text-muted-foreground" aria-hidden="true"
            >esc</span
          ></div
        ><ul id={`${idBase}-list`} role="listbox" class="max-h-72 overflow-y-auto p-1.5"
          >{#if !flat.length}<li class="px-2.5 py-6 text-center text-[12px] text-muted-foreground"
              >{#if typeof empty === "function"}{@render empty({ query: query.trim() })}{:else}{empty}{/if}</li
            >{/if}{#each [...groups] as [group, members] (group)}{#if group}<li
                aria-hidden="true"
                class="px-2.5 pt-2 pb-1 text-[9px] uppercase tracking-[0.2em] text-muted-foreground"
              >{group}</li
              >{/if}{#each members as item (item)}<!-- svelte-ignore a11y_click_events_have_key_events --><li
                id={`${idBase}-${indexOf(item)}`}
                role="option"
                aria-selected={indexOf(item) === active}
                class={cn(
                  "flex cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-[12px] transition-colors",
                  CONTROL_BUTTON,
                  indexOf(item) === active
                    ? "bg-card text-foreground"
                    : "text-muted-foreground hover:bg-card/60 hover:text-foreground",
                )}
                onclick={() => pick(item.value)}
                onpointermove={() => (active = indexOf(item))}
              ><span class="size-1.5 shrink-0 rounded-[1px] bg-current opacity-60" aria-hidden="true"></span><span
                  class="min-w-0 flex-1 truncate">{item.label}</span
                >{#if item.kbd}<kbd
                    class="rounded border border-border/60 px-1 text-[9px] tabular-nums text-muted-foreground"
                    >{item.kbd}</kbd
                  >{/if}</li
              >{/each}{/each}</ul
        ></div
      ></div
    >{/if}</Portal
>
