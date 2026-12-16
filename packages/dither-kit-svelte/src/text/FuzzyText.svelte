<!-- Text with an analog fuzz: SVG turbulence driving a displacement, native,
  no canvas; the filter's SMIL is on the kit's clock when a renderer
  directs it. -->
<script lang="ts">
  import { onMount } from "svelte"
  import { directSmil } from "@dither-ui/kit/engine/clock.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { FuzzyTextProps } from "./props"
  import "@dither-ui/kit/engine/FuzzyText.css"

  let { text = "FUZZY", intensity = 4, class: className }: FuzzyTextProps = $props()

  // One id for the server's markup and the client's.
  const id = $props.id()
  const uid = `dither-fuzz-${id}`
  let host: SVGSVGElement | undefined = $state()
  onMount(() => (host ? directSmil(host) : undefined))
</script>

<span class={cn("dither-fuzzy relative inline-block", className)} aria-label={text}
  ><svg bind:this={host} width="0" height="0" class="absolute" aria-hidden="true"
    ><defs
      ><filter id={uid} x="-20%" y="-20%" width="140%" height="140%"
        ><feTurbulence type="fractalNoise" baseFrequency="0.012 0.4" numOctaves="2" seed="7" result="n"
          ><animate
            attributeName="baseFrequency"
            dur="1.6s"
            values="0.012 0.4;0.02 0.55;0.012 0.4"
            repeatCount="indefinite"
          /></feTurbulence
        ><feDisplacementMap
          in="SourceGraphic"
          in2="n"
          scale={intensity}
          xChannelSelector="R"
          yChannelSelector="G"
        /></filter
      ></defs
    ></svg
  ><span aria-hidden="true" style:filter={`url(#${uid})`}>{text}</span></span
>
