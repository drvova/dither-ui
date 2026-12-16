<!-- Icon picker over the kit's own glyph set: a filter field over the names
  and a radio grid (native radio semantics: arrows walk the whole grid, one
  tab stop). The value is the icon's name. -->
<script lang="ts">
  import { ICONS } from "@dither-ui/kit/engine/icons.ts"
  import { filterByQuery } from "@dither-ui/kit/engine/pick.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import Icon from "../primitives/Icon.svelte"
  import type { IconPickerProps } from "./props"

  let {
    modelValue,
    size = 16,
    placeholder = "Filter icons…",
    disabled = false,
    class: className,
    onUpdateModelValue,
  }: IconPickerProps = $props()

  const names = Object.keys(ICONS) as Array<keyof typeof ICONS>

  let query = $state("")
  const filtered = $derived(filterByQuery(names, query, (n) => n))
</script>

<div
  class={cn(
    "grid gap-2 rounded-md border border-border bg-background/60 p-2",
    disabled && "pointer-events-none opacity-40",
    className,
  )}
  ><input
    value={query}
    type="search"
    {placeholder}
    {disabled}
    class="min-h-8 w-full rounded border border-border/70 bg-transparent px-2 py-1 text-[12.5px] text-foreground outline-none placeholder:text-placeholder focus-visible:border-ring motion-reduce:transition-none"
    oninput={(e) => (query = e.currentTarget.value)}
  /><div class="grid max-h-48 grid-cols-6 gap-1 overflow-auto sm:grid-cols-8"
    >{#each filtered as name (name)}<label
        title={name}
        class={cn(
          "grid aspect-square cursor-pointer place-items-center rounded border transition-colors motion-reduce:transition-none",
          modelValue === name
            ? "border-accent/70 bg-accent/15 text-foreground"
            : "border-transparent text-muted-foreground hover:border-border hover:text-foreground",
        )}
        ><input
          class="sr-only"
          type="radio"
          name="dk-icon-picker"
          aria-label={name}
          value={name}
          checked={modelValue === name}
          {disabled}
          onchange={() => onUpdateModelValue?.(name)}
        /><Icon {name} {size} /></label
      >{/each}{#if filtered.length === 0}<p class="col-span-full px-1 py-2 text-[12px] text-muted-foreground"
        >No icons match “{query}”</p
      >{/if}</div
  ></div
>
