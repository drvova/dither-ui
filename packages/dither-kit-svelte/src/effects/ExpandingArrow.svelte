<!-- An accent tile that expands into a dotted-arrow trail on hover or focus:
  the trail is stamped by a repeating radial gradient in the accent hue and
  the head tile nudges forward. Reduced motion reveals the trail instantly. -->
<script lang="ts">
  import { cssColor } from "@dither-ui/kit/engine/palette.ts"
  import { CONTROL_BUTTON } from "@dither-ui/kit/tailwind/control.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { ExpandingArrowProps } from "./props"
  import "@dither-ui/kit/engine/ExpandingArrow.css"

  let { color = "blue", disabled = false, class: className, children, ...rest }: ExpandingArrowProps = $props()
</script>

<button
  type="button"
  {...rest}
  {disabled}
  class={cn(
    "dk-arrow inline-flex items-center gap-3 rounded-md border border-border/60 bg-card/60 py-1.5 pr-1.5 pl-3.5 font-mono text-[12px] text-muted-foreground transition-colors select-none hover:text-foreground focus-visible:text-foreground",
    CONTROL_BUTTON,
    className,
  )}
>{#if children}{@render children()}{:else}Explore the kit{/if}<span aria-hidden="true" class="flex items-center"><span
      class="dk-arrow-trail h-[3px] w-0 opacity-0 transition-[width,opacity] duration-300 ease-out motion-reduce:transition-none"
      style="background-size: 6px 3px; background-position: center"
      style:background-image={`radial-gradient(circle, ${cssColor(color)} 1.5px, transparent 1.5px)`}
    ></span><span
      class="dk-arrow-head grid size-8 shrink-0 place-items-center rounded-md text-[14px] text-background transition-transform duration-300 ease-out motion-reduce:transition-none"
      style:background={cssColor(color)}>→</span
    ></span></button>
