<!-- A border of `color` that crackles: turbulence displaces it into an arc,
  reseeded `speed` times every 2 seconds, on the kit's clock when a renderer
  directs it. -->
<script lang="ts">
  import { onMount } from "svelte"
  import { directSmil } from "@dither-ui/kit/engine/clock.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { ElectricBorderProps } from "./props"
  import "@dither-ui/kit/engine/ElectricBorder.css"

  let { color = "#5227FF", speed = 1, thickness = 2, class: className, children }: ElectricBorderProps = $props()

  const id = $props.id()
  const uid = `dither-electric-${id}`
  const dur = $derived(`${2 / Math.max(0.1, speed)}s`)
  // The filter's SMIL is on the kit's clock when a renderer directs it.
  let host: SVGSVGElement | undefined
  onMount(() => {
    if (host) return directSmil(host)
  })
</script>

<div class={cn("dk-electric-border relative inline-block rounded-[12px] px-4 py-2", className)}>
  <!-- 0x0 filter host: turbulence displaces the overlay border into an arc --><svg
    bind:this={host}
    width="0"
    height="0"
    class="absolute"
    aria-hidden="true"
    ><defs
      ><filter id={uid} x="-20%" y="-20%" width="140%" height="140%"
        ><feTurbulence type="turbulence" baseFrequency="0.02" numOctaves="3" seed="0" result="n"
          ><animate attributeName="seed" from="0" to="12" dur={dur} repeatCount="indefinite" /></feTurbulence
        ><feDisplacementMap in="SourceGraphic" in2="n" scale={thickness * 3} /></filter
      ></defs
    ></svg
  ><div
    class="pointer-events-none absolute inset-0 rounded-[12px]"
    style:border={`${thickness}px solid ${color}`}
    style:filter={`url(#${uid})`}
    aria-hidden="true"
  ></div><div class="relative">{@render children?.()}</div>
</div>
