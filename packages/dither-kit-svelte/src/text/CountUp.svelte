<!-- A count from `from` to `to` that runs once it is seen: each digit an
  odometer column rolling on an ease-out over `duration` (`CountUp.css`),
  so the kit clock holds it when directed. Reduced motion shows the end. -->
<script lang="ts">
  import { onMount } from "svelte"
  import { formatFixed } from "@dither-ui/kit/engine/format-number.ts"
  import { latestEntry } from "@dither-ui/kit/engine/visibility.ts"
  import { cn } from "@dither-ui/kit/tailwind/lib.ts"
  import { countPlaces } from "@dither-ui/kit/engine/text-motion.ts"
  import type { CountUpProps } from "./props"
  import "@dither-ui/kit/engine/CountUp.css"

  let { to, from = 0, duration = 1500, decimals = 0, class: className }: CountUpProps = $props()

  let el: HTMLSpanElement | undefined = $state()
  let run = $state(false)
  const places = $derived(countPlaces(from, to, decimals))

  onMount(() => {
    if (typeof IntersectionObserver === "undefined") return void (run = true)
    const io = new IntersectionObserver((entries) => {
      if (!latestEntry(entries)?.isIntersecting) return
      run = true
      io.disconnect()
    })
    if (el) io.observe(el)
    return () => io.disconnect()
  })
</script>

<span
  bind:this={el}
  class={cn("dk-count-up inline-flex tabular-nums", className)}
  data-count={run ? "run" : "wait"}
  style:--dk-count-dur={`${Math.max(1, duration)}ms`}
  ><span class="sr-only">{formatFixed(to, decimals)}</span
  >{#each places as place, i (i)}{#if place.rows}<span aria-hidden="true" class="dk-count-cell"
          ><span class="dk-count-column" style:--dk-start={String(place.start)} style:--dk-end={String(place.end)}
            >{Array.from({ length: place.rows }, (_, r) => r % 10).join("\n")}</span
          ></span
        >{:else}<span aria-hidden="true">{place.char}</span>{/if}{/each}</span
>
