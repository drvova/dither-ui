<!-- A full-cover diagonal shine that sweeps across its content on hover. -->
<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { GlareHoverProps } from "./props"
  import "@dither-ui/kit/engine/GlareHover.css"

  let { class: className, children }: GlareHoverProps = $props()
</script>

<div class={cn("dk-glare-hover dither-glare relative inline-block overflow-hidden rounded-[12px]", className)}>{@render children?.()}<div
    class="glare pointer-events-none absolute inset-0"
    aria-hidden="true"
  ></div></div>
