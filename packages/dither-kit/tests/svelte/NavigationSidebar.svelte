<!-- A sidebar (or a rail) as a reader writes one, for the specs: a header
  and a footer, a group of items, and a sub-menu with one item in it. -->
<script lang="ts">
  import DitherRail from "../../src/svelte/navigation/DitherRail.svelte"
  import DitherSidebar from "../../src/svelte/navigation/DitherSidebar.svelte"
  import DitherSidebarGroup from "../../src/svelte/navigation/DitherSidebarGroup.svelte"
  import DitherSidebarItem from "../../src/svelte/navigation/DitherSidebarItem.svelte"
  import DitherSidebarSub from "../../src/svelte/navigation/DitherSidebarSub.svelte"
  import type { DitherSidebarProps } from "../../src/svelte/navigation/props"
  import type { PixelColor } from "../../src/engine/pixel.ts"

  type ItemSpec = { label: string; active?: boolean; badge?: string | number; color?: PixelColor; icon?: string }

  let {
    rail = false,
    items,
    group,
    sub,
    head,
    foot,
    onPick,
    onSub,
    ...rest
  }: DitherSidebarProps & {
    rail?: boolean
    items: ItemSpec[]
    group?: string
    sub?: { label: string; open: boolean; icon?: string }
    head?: string
    foot?: string
    onPick?: (label: string) => void
    onSub?: (open: boolean) => void
  } = $props()
</script>

{#snippet headSnippet()}<span>{head}</span>{/snippet}
{#snippet footSnippet()}<span>{foot}</span>{/snippet}
{#snippet glyph(text: string)}<b>{text}</b>{/snippet}
{#snippet body()}<DitherSidebarGroup label={group}
    >{#each items as it (it.label)}{#if it.icon}<DitherSidebarItem
          label={it.label}
          active={it.active}
          badge={it.badge}
          color={it.color}
          onSelect={() => onPick?.(it.label)}
        >{#snippet icon()}{@render glyph(it.icon!)}{/snippet}</DitherSidebarItem
        >{:else}<DitherSidebarItem
          label={it.label}
          active={it.active}
          badge={it.badge}
          color={it.color}
          onSelect={() => onPick?.(it.label)}
        />{/if}{/each}</DitherSidebarGroup
  >{#if sub}<DitherSidebarSub label={sub.label} modelValue={sub.open} onUpdateModelValue={onSub}
      ><DitherSidebarItem label="Nested" /></DitherSidebarSub
    >{/if}{/snippet}

{#if rail}<DitherRail
    label={rest.label}
    side={rest.side}
    class={rest.class}
    header={head ? headSnippet : undefined}
    footer={foot ? footSnippet : undefined}>{@render body()}</DitherRail
  >{:else}<DitherSidebar
    {...rest}
    header={head ? headSnippet : undefined}
    footer={foot ? footSnippet : undefined}>{@render body()}</DitherSidebar
  >{/if}
