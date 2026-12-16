<!-- One glyph from the hand-rolled set: 24×24 stroke geometry in
  currentColor, sized in px (default 16). A11y follows the icon rule:
  decorative by default, `label` promotes it to role=img with a name. An
  unknown name is a loud error, never an empty box. -->
<script lang="ts">
  import { ICONS, iconSymbolId } from "@dither-ui/kit/engine/icons.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import { useIconSprite } from "./icon-sprite"
  import type { IconProps } from "./props"

  let { name, size = 16, label, strokeWidth = 2, class: className }: IconProps = $props()
  const sprite = useIconSprite()

  const paths = $derived.by(() => {
    const glyph = ICONS[name]
    if (!glyph) throw new Error(`[dither-kit] unknown icon: "${name}"`)
    return [...glyph]
  })
</script>

<svg
  width={size}
  height={size}
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width={strokeWidth}
  stroke-linecap="round"
  stroke-linejoin="round"
  role={label ? "img" : undefined}
  aria-label={label || undefined}
  aria-hidden={label ? undefined : "true"}
  focusable={label ? undefined : "false"}
  class={cn("", className)}
>{#if sprite() !== null && paths}<use href={`${sprite()}#${iconSymbolId(name)}`} />{:else}{#each paths as d, i (i)}<path {d} />{/each}{/if}</svg>
