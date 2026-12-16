<!-- Single-open accordion on a weighted spring: a panel opens on the spring
  (its content rising past its mark and settling), closes briskly, all in
  CSS (`BouncyAccordion.css`). Icon rows lead each header; reduced motion
  swaps every glide for an instant reveal. -->
<script lang="ts">
  import { cssColor } from "@dither-ui/kit/engine/palette.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { BouncyAccordionProps } from "./props"
  import "@dither-ui/kit/engine/BouncyAccordion.css"

  let { items, modelValue = "", color = "blue", class: className, onUpdateModelValue, slots }: BouncyAccordionProps =
    $props()

  const uid = $props.id()
  const id = `dk-bouncy-${uid}`
  const isOpen = (v: string) => modelValue === v
  const toggle = (v: string) => onUpdateModelValue?.(isOpen(v) ? "" : v)
</script>

<div class={cn(className)}>{#each items as item, i (item)}<div class="border-t border-border/40 first:border-t-0"><button
        type="button"
        aria-expanded={isOpen(item.value)}
        aria-controls={`${id}-${i}`}
        class="flex w-full items-center gap-3 py-2 text-left text-[13px] text-foreground transition-colors focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none"
        onclick={() => toggle(item.value)}
        ><span
          aria-hidden="true"
          class="grid size-8 shrink-0 place-items-center rounded-md border border-border/60 bg-card/60 text-[13px]"
          style:color={cssColor(item.color ?? color)}
          >{#if item.icon}{item.icon}{:else}<span
              class="size-2 rounded-[2px]"
              style:background={cssColor(item.color ?? color)}
            ></span>{/if}</span
        ><span class="min-w-0 flex-1"><span class="block truncate">{item.label}</span>{#if item.hint}<span
              class="block truncate text-[11px] text-muted-foreground">{item.hint}</span
            >{/if}</span
        ><span
          aria-hidden="true"
          class={cn(
            "text-muted-foreground transition-transform duration-200 motion-reduce:transition-none",
            isOpen(item.value) ? "rotate-90" : "",
          )}>›</span
        ></button
      ><div
        id={`${id}-${i}`}
        inert={!isOpen(item.value)}
        class="dk-bouncy-panel"
        data-open={isOpen(item.value) ? "" : undefined}
      ><div class="dk-bouncy-content pt-1 pb-3 pl-11 text-[13px] leading-relaxed text-muted-foreground">{#if slots?.[item.value]}{@render slots[item.value]()}{:else}{item.content}{/if}</div></div></div>{/each}</div>
