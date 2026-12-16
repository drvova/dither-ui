<!-- Icon bar where only the active tab unfolds its label; the rest stay
  square glyphs. The label slides through a 0fr -> 1fr column, the house
  grid trick, stilled under reduced motion. -->
<script lang="ts">
  import { cssColor } from "@dither-ui/kit/engine/palette.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { ExpandTab, ExpandTabsProps } from "./props"

  let { tabs, modelValue, color = "blue", class: className, onUpdateModelValue }: ExpandTabsProps = $props()

  const hue = (t: ExpandTab) => cssColor(t.color ?? color)
</script>

<div class={cn("inline-flex gap-1 rounded-lg border border-border/60 bg-background/40 p-1", className)} role="tablist">
  {#each tabs as t (t)}<button
      type="button"
      role="tab"
      aria-selected={modelValue === t.value}
      class={cn(
        "flex h-8 items-center gap-0 rounded-md px-2.5 font-mono text-[12px] transition-colors",
        modelValue === t.value ? "bg-card text-foreground" : "text-muted-foreground hover:bg-card/60 hover:text-foreground",
      )}
      onclick={() => onUpdateModelValue?.(t.value)}
      ><span
        aria-hidden="true"
        class="size-1.5 shrink-0 rounded-[1px]"
        style:background={modelValue === t.value ? hue(t) : "currentColor"}
        style:opacity={modelValue === t.value ? 1 : 0.7}
      ></span><span
        class="grid transition-[grid-template-columns] ease-[var(--ease-pill)] duration-[var(--duration-pill)] motion-reduce:transition-none"
        style:grid-template-columns={modelValue === t.value ? "1fr" : "0fr"}
        ><span class="min-w-0 overflow-hidden whitespace-nowrap" class:pl-2={modelValue === t.value}>{t.label}</span></span
      ></button
    >{/each}
</div>
