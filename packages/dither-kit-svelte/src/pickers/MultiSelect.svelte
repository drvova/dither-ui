<!-- Multi-select as chips and a filterable option list: native checkboxes
  carry the semantics, the query narrows the pool, the picked chips stay in
  view and each can be removed. `value` is the picked set. -->
<script lang="ts">
  import { filterByQuery } from "@dither-ui/kit/engine/pick.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import Input from "../controls/Input.svelte"
  import Icon from "../primitives/Icon.svelte"
  import type { MultiSelectProps } from "./props"

  let {
    options,
    value,
    placeholder = "Search…",
    disabled = false,
    class: className,
    onUpdateModelValue,
    onSearch,
  }: MultiSelectProps = $props()

  let query = $state("")

  const filtered = $derived(filterByQuery(options ?? [], query, (o) => o))
  const selected = $derived(value ?? [])

  const isChecked = (option: string): boolean => selected.includes(option)

  function toggle(option: string, checked: boolean) {
    onUpdateModelValue?.(checked ? [...selected, option] : selected.filter((o) => o !== option))
  }

  function remove(option: string) {
    onUpdateModelValue?.(selected.filter((o) => o !== option))
  }
</script>

<div
  class={cn(
    "grid gap-2 rounded-md border border-border bg-background/60 p-2",
    disabled && "pointer-events-none opacity-40",
    className,
  )}
  >{#if selected.length > 0}<div class="flex flex-wrap gap-1.5"
      >{#each selected as option (option)}<span
          class="inline-flex items-center gap-1 rounded border border-border/70 bg-card px-1.5 py-0.5 text-[12px]"
          >{option}<button
            type="button"
            aria-label={`Remove ${option}`}
            class="rounded p-0.5 text-muted-foreground transition-colors hover:text-foreground motion-reduce:transition-none"
            onclick={() => remove(option)}><Icon name="Close" size={10} /></button
          ></span
        >{/each}</div
    >{/if}<Input
    modelValue={query}
    type="search"
    {placeholder}
    {disabled}
    class="min-h-8 py-1"
    onUpdateModelValue={(v) => {
      query = v
      onSearch?.(v)
    }}
  /><ul class="grid max-h-44 gap-0.5 overflow-auto"
    >{#if filtered.length === 0}<li class="px-2 py-1.5 text-[12px] text-muted-foreground">No matches</li>{/if}{#each filtered as option (option)}<li
        ><label
          class={cn(
            "flex cursor-pointer items-center gap-2 rounded px-2 py-1.5 text-[13px] transition-colors hover:bg-accent/10 motion-reduce:transition-none",
            isChecked(option) ? "text-foreground" : "text-muted-foreground",
          )}
          ><input
            type="checkbox"
            class="size-3.5 accent-[currentColor]"
            checked={isChecked(option)}
            {disabled}
            onchange={(e) => toggle(option, e.currentTarget.checked)}
          />{option}</label
        ></li
      >{/each}</ul
  ></div
>
