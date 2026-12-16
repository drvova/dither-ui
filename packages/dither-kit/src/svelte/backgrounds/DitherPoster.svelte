<script lang="ts">
  import type { Classed } from "../runtime/props"
  import Background from "./Background.svelte"
  import { DITHER_POSTER, type DitherPosterProps } from "./dither-poster"

  let props: Classed<DitherPosterProps> = $props()
</script>

<Background spec={DITHER_POSTER} {props} />
