<!-- The interactive thumbnail: a parent link is the trigger, a masked frame
  (radius + hairline border + overflow hidden) holds a cover-fit image that
  rests recessed, 70% opacity under a Bayer dot veil, and on hover the whole
  thing wakes: the image scales up a touch while fading to full opacity as
  the veil dissolves. One transition block, interruptible mid-flight,
  clipped by the frame so the zoom never escapes it. zoom-in cursor
  announces the affordance before the first pixel moves. -->
<script lang="ts">
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import type { ThumbnailProps } from "./props"
  import "@dither-ui/kit/engine/Thumbnail.css"

  let { src, alt, href, ratio = "1.618", veilCell = 4, class: className, ...rest }: ThumbnailProps = $props()
</script>

<a
  {...rest}{href}
  aria-label={alt}
  class={cn(
    "dk-thumb relative block cursor-zoom-in overflow-hidden rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
    className,
  )}
  style:aspect-ratio={ratio}
><span class="absolute inset-0 block overflow-hidden rounded-[inherit] border border-border/70"><img
      {src}{alt}
      loading="lazy"
      decoding="async"
      class="dk-thumb-img h-full w-full object-cover opacity-70 transition-[opacity,scale] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
    /><!-- The recessed veil: the house Bayer lattice as a dot overlay. It is
      what makes the resting state feel sunk into the page rather than merely
      dimmed, and it dissolves as the image wakes. --><span
      aria-hidden="true"
      class="dither-veil pointer-events-none absolute inset-0 opacity-100 transition-opacity duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
      style:background-size={`${veilCell * 4}px ${veilCell * 4}px`}
    ></span></span></a>
