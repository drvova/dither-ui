<!-- The close's print of heat (`HeatPrint`, the footer's own ramp): it
  drifts as its band arrives, then only under the hand over the band. -->
<script lang="ts">
  import { onMount } from "svelte"
  import { latestEntry } from "@dither-ui/kit/engine/visibility.ts"
  import { useDrive } from "./drive.svelte"
  import { CLOSE } from "./heat"
  import HeatPrint from "./HeatPrint.svelte"

  const heat = useDrive()
  let at: HTMLSpanElement | undefined
  onMount(() => {
    const band = at?.closest<HTMLElement>(".close")
    if (!band) return
    const hand = () => heat.drive()
    band.addEventListener("pointermove", hand)
    let seen: IntersectionObserver | null = null
    if (typeof IntersectionObserver !== "undefined") {
      seen = new IntersectionObserver(
        (entries) => {
          if (!latestEntry(entries)?.isIntersecting) return
          heat.drive(CLOSE.drift)
          seen?.disconnect()
        },
        { threshold: 0.25 },
      )
      seen.observe(band)
    }
    return () => {
      band.removeEventListener("pointermove", hand)
      seen?.disconnect()
    }
  })
</script>

<span bind:this={at} hidden></span><HeatPrint paused={!heat.driven} />
